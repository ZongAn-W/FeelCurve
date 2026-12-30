import { BadRequestException, HttpException, HttpStatus, Injectable, Logger, Optional } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Prisma } from "@prisma/client";
import { isUUID } from "class-validator";
import { isIP } from "node:net";
import { createHmac, randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { GeoService } from "../analytics/geo";
import { beijingDay } from "../analytics/time";
import { markCollectionStart } from "../analytics/tracking-start";
import { classifyBrowser, classifyDevice, classifyOs } from "../analytics/ua";
import { analyticsMarker, sanitizeGrowthPath, sanitizeLocale } from "../analytics/growth-fields";
import { liveSlugs, stacks, variants } from "./catalog";

const SURFACES = ["hero", "library_card", "effect_desktop", "effect_mobile", "prompt_panel", "other"];
const MCP_CLIENTS = ["codex", "cursor", "claude", "other", "unknown"];

function validateSlug(slug: string) {
  if (!liveSlugs.has(slug)) throw new BadRequestException("INVALID_EFFECT_SLUG");
}

function parseCopy(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new BadRequestException("INVALID_PROMPT_COPY");
  const record = body as Record<string, unknown>;
  const allowed = new Set(["stack", "variant", "lang", "requestId", "browserId", "surface", "visitorId", "sessionId", "pagePath", "locale"]);
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new BadRequestException("INVALID_PROMPT_COPY");
  }
  const { stack, variant, lang, requestId, browserId, surface, visitorId, sessionId, pagePath, locale } = record;
  if (
    (browserId !== undefined && (typeof browserId !== "string" || !isUUID(browserId, "4"))) ||
    (visitorId !== undefined && (typeof visitorId !== "string" || !isUUID(visitorId, "4"))) ||
    (sessionId !== undefined && (typeof sessionId !== "string" || !isUUID(sessionId, "4"))) ||
    (pagePath !== undefined && !sanitizeGrowthPath(pagePath)) ||
    (locale !== undefined && !sanitizeLocale(locale)) ||
    typeof stack !== "string" || !stacks.includes(stack) ||
    typeof variant !== "string" || !variants.includes(variant) ||
    (lang !== "zh" && lang !== "en") ||
    typeof requestId !== "string" || !isUUID(requestId, "4") ||
    (surface !== undefined && (typeof surface !== "string" || !SURFACES.includes(surface)))
  ) throw new BadRequestException("INVALID_PROMPT_COPY");
  return {
    stack, variant, lang, requestId,
    browserId: browserId ? browserId.toLowerCase() : undefined,
    surface: surface as string | undefined,
    visitorId: visitorId ? visitorId.toLowerCase() : undefined,
    sessionId: sessionId ? sessionId.toLowerCase() : undefined,
    pagePath: pagePath === undefined ? undefined : (sanitizeGrowthPath(pagePath) as string),
    locale: locale === undefined ? undefined : sanitizeLocale(locale),
  };
}

type Total = { slug: string; count: number };
type CopyWindow = { attempts: number; writes: Map<string, Promise<Total>> };
type DedupeOutcome = { effective: number; reason: string };
type CopyMeta = { userAgent?: string };
const COPY_DEDUP_WINDOW_MS = 5 * 60 * 1000;

function pageTypeForPath(path: string): string {
  if (path === "/") return "homepage";
  if (path === "/effects") return "listing";
  if (/^\/effects\/[a-z0-9-]+$/.test(path)) return "effect_detail";
  if (path === "/mcp/setup") return "mcp_setup";
  if (path === "/login") return "login";
  if (path === "/register") return "register";
  if (path === "/favorites") return "favorites";
  return "other";
}

@Injectable()
export class CopiesService {
  private readonly logger = new Logger(CopiesService.name);
  // One PM2 process. Keep only a bounded, short-lived window, never an event log.
  private readonly windows = new Map<string, CopyWindow>();
  // SQLite has a single writer. Queue before acquiring Prisma connections so
  // concurrent requests cannot exhaust the pool waiting for the write lock.
  private writeTail: Promise<void> = Promise.resolve();
  private pendingMcp = 0;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Optional() private readonly geo?: GeoService,
  ) {}

  async all() {
    const rows = await this.prisma.promptCopy.groupBy({ by: ["slug"], _sum: { effectiveCount: true } });
    const counts: Record<string, number> = Object.fromEntries(Array.from(liveSlugs, (slug) => [slug, 0]));
    for (const row of rows) {
      if (liveSlugs.has(row.slug)) counts[row.slug] = row._sum.effectiveCount ?? 0;
    }
    return { counts };
  }

  async usage() {
    const [{ counts: web }, rows] = await Promise.all([
      this.all(),
      this.prisma.mcpPromptUse.groupBy({ by: ["slug"], _sum: { effectiveCount: true } }),
    ]);
    const mcp: Record<string, number> = {};
    const counts: Record<string, number> = { ...web };
    for (const row of rows) {
      if (!liveSlugs.has(row.slug)) continue;
      mcp[row.slug] = row._sum.effectiveCount ?? 0;
      counts[row.slug] += mcp[row.slug];
    }
    return { counts, web, mcp };
  }

  private marker(slug: string, kind: string, id: string) {
    const key = this.config.get<string>("JWT_SECRET") ?? "local-copy-markers";
    return createHmac("sha256", key)
      .update(JSON.stringify(["prompt-copy-window", slug, kind, id]))
      .digest("hex");
  }

  private async clearExpiredClaims(tx: Prisma.TransactionClient, nowMs: number) {
    await tx.promptCopyWindow.deleteMany({
      where: { claimedAt: { lte: new Date(nowMs - COPY_DEDUP_WINDOW_MS) } },
    });
  }

  private actor(kind: string, id: string) {
    const key = this.config.get<string>("ANALYTICS_SALT") || this.config.get<string>("JWT_SECRET") || "local-analytics-salt";
    return analyticsMarker(key, kind, id);
  }

  private enqueue<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    const transaction = this.writeTail.then(() => this.prisma.$transaction(fn));
    this.writeTail = transaction.then(() => undefined, () => undefined);
    return transaction;
  }

  /** Detail rows are best-effort inside the business transaction; totals never depend on them. */
  private async saveUsage(tx: Prisma.TransactionClient, data: {
    occurredAt: Date; slug: string; source: string; surface?: string | null; client?: string | null;
    stack: string; variant: string; lang: string; authenticated: boolean; effective: boolean;
    dedupReason: string; eventId: string; actorMarker?: string | null; address?: string; userAgent?: string;
    visitorMarker?: string | null; sessionMarker?: string | null; userMarker?: string | null;
    pagePath?: string | null; locale?: string | null;
  }) {
    try {
      const events = (tx as unknown as { usageEvent?: Prisma.TransactionClient["usageEvent"] }).usageEvent;
      if (!events) return;
      const geo = this.geo?.lookup(data.address) ?? { country: null, region: null, city: null };
      const ua = data.source === "web" ? data.userAgent : undefined;
      await events.create({
        data: {
          occurredAt: data.occurredAt,
          day: beijingDay(data.occurredAt.getTime()),
          slug: data.slug, source: data.source, surface: data.surface ?? null, client: data.client ?? null,
          stack: data.stack, variant: data.variant, lang: data.lang,
          country: geo.country, region: geo.region, city: geo.city,
          deviceType: ua ? classifyDevice(ua) : null, browser: ua ? classifyBrowser(ua) : null, os: ua ? classifyOs(ua) : null,
          authenticated: data.authenticated, effective: data.effective, dedupReason: data.dedupReason,
          eventId: data.eventId, actorMarker: data.actorMarker ?? null,
          visitorMarker: data.visitorMarker ?? null, sessionMarker: data.sessionMarker ?? null,
          userMarker: data.userMarker ?? null, pagePath: data.pagePath ?? null,
          pageType: data.pagePath ? pageTypeForPath(data.pagePath) : null,
          locale: data.locale ?? null,
        },
      });
      await markCollectionStart(tx, beijingDay(data.occurredAt.getTime()));
    } catch (error) {
      this.logger.warn(`Usage detail write skipped: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }

  recordMcp(body: unknown) {
    if (this.pendingMcp >= 64) throw new HttpException("USAGE_BUSY", HttpStatus.TOO_MANY_REQUESTS);
    const { slug, stack, variant, lang, client, address } = (body ?? {}) as Record<string, unknown>;
    if (!body || typeof body !== "object" || Object.keys(body).length !== 6 ||
        typeof slug !== "string" || !liveSlugs.has(slug) ||
        typeof stack !== "string" || !stacks.includes(stack) ||
        typeof variant !== "string" || !variants.includes(variant) ||
        (lang !== "zh" && lang !== "en") ||
        typeof client !== "string" || !MCP_CLIENTS.includes(client) ||
        typeof address !== "string" || !isIP(address)) {
      throw new BadRequestException("INVALID_MCP_USAGE");
    }
    const dimensions = { slug, stack, variant, lang, client };
    const nowMs = Date.now();
    const occurredAt = new Date(nowMs);
    const marker = this.marker(slug, "mcp:" + client, address);
    this.pendingMcp++;
    return this.enqueue(async (tx) => {
      await this.clearExpiredClaims(tx, nowMs);
      let effectiveCount = 0;
      if (!await tx.promptCopyWindow.findUnique({ where: { marker }, select: { marker: true } })) {
        await tx.promptCopyWindow.create({ data: { marker, claimedAt: occurredAt, unclaimed: false } });
        effectiveCount = 1;
      }
      await tx.mcpPromptUse.upsert({
        where: { slug_stack_variant_lang_client: dimensions },
        create: { ...dimensions, count: 1, effectiveCount },
        update: { count: { increment: 1 }, effectiveCount: { increment: effectiveCount } },
      });
      await this.saveUsage(tx, {
        occurredAt, slug, source: "mcp", client, stack, variant, lang, authenticated: false,
        effective: effectiveCount === 1, dedupReason: effectiveCount === 1 ? "first_use" : "window_duplicate",
        eventId: "mcp:" + randomUUID(), actorMarker: this.actor("mcp", client + ":" + address), address,
      });
    }).finally(() => { this.pendingMcp--; });
  }

  async get(slug: string): Promise<Total> {
    validateSlug(slug);
    const result = await this.prisma.promptCopy.aggregate({ where: { slug }, _sum: { effectiveCount: true } });
    return { slug, count: result._sum.effectiveCount ?? 0 };
  }

  private async claimWindow(
    tx: Prisma.TransactionClient, nowMs: number, slug: string, userId: string | null, browserId?: string,
  ): Promise<DedupeOutcome> {
    await this.clearExpiredClaims(tx, nowMs);
    const claimedAt = new Date(nowMs);

    let guestCredit = false;
    if (browserId) {
      const marker = this.marker(slug, "browser", browserId);
      const seen = await tx.promptCopyWindow.findUnique({ where: { marker } });
      if (!userId) {
        if (seen) return { effective: 0, reason: "window_duplicate" };
        await tx.promptCopyWindow.create({ data: { marker, claimedAt, unclaimed: true } });
        return { effective: 1, reason: "first_use" };
      }
      guestCredit = Boolean(seen?.unclaimed);
      // A signed-in visit also marks this browser so logout cannot count again in the window.
      if (seen) {
        await tx.promptCopyWindow.update({ where: { marker }, data: { claimedAt, unclaimed: false } });
      } else {
        await tx.promptCopyWindow.create({ data: { marker, claimedAt, unclaimed: false } });
      }
    }
    // Older clients and storage-blocked guests can report raw copies only.
    if (!userId) return { effective: 0, reason: "missing_identity" };
    const accountMarker = this.marker(slug, "account", userId);
    if (await tx.promptCopyWindow.findUnique({ where: { marker: accountMarker }, select: { marker: true } })) {
      return { effective: 0, reason: "window_duplicate" };
    }
    await tx.promptCopyWindow.create({ data: { marker: accountMarker, claimedAt, unclaimed: false } });
    if (guestCredit) return { effective: 0, reason: "guest_to_login_carried" };
    return { effective: 1, reason: "first_use" };
  }

  record(slug: string, body: unknown, address: string, userId: string | null, meta?: CopyMeta): Promise<Total> {
    let entry = this.windows.get(address);
    if (!entry && this.windows.size < 4096) {
      entry = { attempts: 0, writes: new Map() };
      this.windows.set(address, entry);
      setTimeout(() => this.windows.delete(address), 60_000).unref();
    }
    if (!entry || ++entry.attempts > 30) {
      throw new HttpException("COPY_RATE_LIMIT", HttpStatus.TOO_MANY_REQUESTS);
    }
    validateSlug(slug);
    const { requestId, browserId, surface, visitorId, sessionId, pagePath, locale, ...dimensions } = parseCopy(body);
    const key = slug + ":" + requestId;
    const pending = entry.writes.get(key);
    if (pending) return pending.then(() => this.get(slug));

    // Use receipt time even when a write waits in the queue.
    const nowMs = Date.now();
    const occurredAt = new Date(nowMs);
    const where = { slug, ...dimensions };
    const transaction = this.enqueue(async (tx) => {
      const outcome = await this.claimWindow(tx, nowMs, slug, userId, browserId);
      await tx.promptCopy.upsert({
        where: { slug_stack_variant_lang: where },
        create: { ...where, count: 1, effectiveCount: outcome.effective },
        update: { count: { increment: 1 }, effectiveCount: { increment: outcome.effective } },
      });
      const userMarker = userId ? this.actor("user", userId) : null;
      const visitorMarker = visitorId ? this.actor("visitor", visitorId) : null;
      const sessionMarker = sessionId ? this.actor("session", sessionId) : null;
      const actorMarker = userMarker ?? (browserId ? this.actor("browser", browserId) : visitorMarker);
      await this.saveUsage(tx, {
        occurredAt, slug, source: "web", surface: surface ?? "other", ...dimensions, authenticated: Boolean(userId),
        effective: outcome.effective === 1, dedupReason: outcome.reason, eventId: requestId, actorMarker,
        visitorMarker, sessionMarker, userMarker, pagePath: pagePath ?? null, locale: locale ?? null,
        address, userAgent: meta?.userAgent,
      });
    });
    const write = transaction.then(() => this.get(slug));
    entry.writes.set(key, write);
    return write;
  }
}
