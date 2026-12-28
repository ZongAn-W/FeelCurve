import { BadRequestException, HttpException, HttpStatus, Injectable, Logger, Optional } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Prisma } from "@prisma/client";
import { isUUID } from "class-validator";
import { isIP } from "node:net";
import { createHmac, randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { GeoService } from "../analytics/geo";
import { beijingDay } from "../analytics/time";
import { classifyBrowser, classifyDevice, classifyOs } from "../analytics/ua";
import { liveSlugs, stacks, variants } from "./catalog";

const SURFACES = ["hero", "library_card", "effect_desktop", "effect_mobile", "prompt_panel", "other"];
const MCP_CLIENTS = ["codex", "cursor", "claude", "other", "unknown"];

function validateSlug(slug: string) {
  if (!liveSlugs.has(slug)) throw new BadRequestException("INVALID_EFFECT_SLUG");
}

function parseCopy(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new BadRequestException("INVALID_PROMPT_COPY");
  const record = body as Record<string, unknown>;
  const allowed = new Set(["stack", "variant", "lang", "requestId", "browserId", "surface"]);
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new BadRequestException("INVALID_PROMPT_COPY");
  }
  const { stack, variant, lang, requestId, browserId, surface } = record;
  if (
    (browserId !== undefined && (typeof browserId !== "string" || !isUUID(browserId, "4"))) ||
    typeof stack !== "string" || !stacks.includes(stack) ||
    typeof variant !== "string" || !variants.includes(variant) ||
    (lang !== "zh" && lang !== "en") ||
    typeof requestId !== "string" || !isUUID(requestId, "4") ||
    (surface !== undefined && (typeof surface !== "string" || !SURFACES.includes(surface)))
  ) throw new BadRequestException("INVALID_PROMPT_COPY");
  return { stack, variant, lang, requestId, browserId: browserId ? browserId.toLowerCase() : undefined, surface: surface as string | undefined };
}

type Total = { slug: string; count: number };
type CopyWindow = { attempts: number; writes: Map<string, Promise<Total>> };
type DedupeOutcome = { effective: number; reason: string };
type CopyMeta = { userAgent?: string };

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

  private marker(day: number, slug: string, kind: string, id: string) {
    const key = this.config.get<string>("JWT_SECRET") ?? "local-copy-markers";
    return createHmac("sha256", key)
      .update(JSON.stringify(["prompt-copy-day", day, slug, kind, id]))
      .digest("hex");
  }

  private actor(kind: string, id: string) {
    const key = this.config.get<string>("ANALYTICS_SALT") || this.config.get<string>("JWT_SECRET") || "local-copy-markers";
    return createHmac("sha256", key).update(JSON.stringify(["usage-actor", kind, id])).digest("hex");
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
        },
      });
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
    const day = beijingDay(nowMs);
    const marker = this.marker(day, slug, "mcp:" + client, address);
    this.pendingMcp++;
    return this.enqueue(async (tx) => {
      await tx.promptCopyDay.deleteMany({ where: { day: { lt: day } } });
      // The composite key survives process restarts and concurrent requests.
      const effectiveCount = await tx.$executeRaw`INSERT INTO "PromptCopyDay" ("day", "marker", "unclaimed")
        VALUES (${day}, ${marker}, false) ON CONFLICT ("day", "marker") DO NOTHING`;
      await tx.mcpPromptUse.upsert({
        where: { slug_stack_variant_lang_client: dimensions },
        create: { ...dimensions, count: 1, effectiveCount },
        update: { count: { increment: 1 }, effectiveCount: { increment: effectiveCount } },
      });
      await this.saveUsage(tx, {
        occurredAt, slug, source: "mcp", client, stack, variant, lang, authenticated: false,
        effective: effectiveCount === 1, dedupReason: effectiveCount === 1 ? "first_use" : "same_day_duplicate",
        eventId: "mcp:" + randomUUID(), actorMarker: this.actor("mcp", client + ":" + address), address,
      });
    }).finally(() => { this.pendingMcp--; });
  }

  async get(slug: string): Promise<Total> {
    validateSlug(slug);
    const result = await this.prisma.promptCopy.aggregate({ where: { slug }, _sum: { effectiveCount: true } });
    return { slug, count: result._sum.effectiveCount ?? 0 };
  }

  private async claimDay(
    tx: Prisma.TransactionClient, day: number, slug: string, userId: string | null, browserId?: string,
  ): Promise<DedupeOutcome> {
    await tx.promptCopyDay.deleteMany({ where: { day: { lt: day } } });
    const marker = (kind: string, id: string) => this.marker(day, slug, kind, id);

    let guestCredit = false;
    if (browserId) {
      const browser = { day, marker: marker("browser", browserId) };
      const where = { day_marker: browser };
      const seen = await tx.promptCopyDay.findUnique({ where });
      if (!seen) {
        // A signed-in visit also marks this browser so logout cannot count again.
        await tx.promptCopyDay.create({ data: { ...browser, unclaimed: !userId } });
      } else if (userId && seen.unclaimed) {
        // Attribute a guest's earlier credit to the first account that signs in.
        await tx.promptCopyDay.update({ where, data: { unclaimed: false } });
        guestCredit = true;
      }
      if (!userId) return seen ? { effective: 0, reason: "same_day_duplicate" } : { effective: 1, reason: "first_use" };
    }
    // Older clients and storage-blocked guests can report raw copies only.
    if (!userId) return { effective: 0, reason: "missing_identity" };
    const account = { day, marker: marker("account", userId) };
    if (await tx.promptCopyDay.findUnique({ where: { day_marker: account } })) {
      return { effective: 0, reason: "same_day_duplicate" };
    }
    await tx.promptCopyDay.create({ data: account });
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
    const { requestId, browserId, surface, ...dimensions } = parseCopy(body);
    const key = slug + ":" + requestId;
    const pending = entry.writes.get(key);
    if (pending) return pending.then(() => this.get(slug));

    // Use Beijing time at receipt, even when a write waits across midnight.
    const nowMs = Date.now();
    const occurredAt = new Date(nowMs);
    const day = beijingDay(nowMs);
    const where = { slug, ...dimensions };
    const transaction = this.enqueue(async (tx) => {
      const outcome = await this.claimDay(tx, day, slug, userId, browserId);
      await tx.promptCopy.upsert({
        where: { slug_stack_variant_lang: where },
        create: { ...where, count: 1, effectiveCount: outcome.effective },
        update: { count: { increment: 1 }, effectiveCount: { increment: outcome.effective } },
      });
      const actorMarker = userId ? this.actor("user", userId) : browserId ? this.actor("browser", browserId) : null;
      await this.saveUsage(tx, {
        occurredAt, slug, source: "web", surface: surface ?? "other", ...dimensions, authenticated: Boolean(userId),
        effective: outcome.effective === 1, dedupReason: outcome.reason, eventId: requestId, actorMarker,
        address, userAgent: meta?.userAgent,
      });
    });
    const write = transaction.then(() => this.get(slug));
    entry.writes.set(key, write);
    return write;
  }
}
