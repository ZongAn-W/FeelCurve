import { BadRequestException, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Prisma } from "@prisma/client";
import { isUUID } from "class-validator";
import { isIP } from "node:net";
import { createHmac } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs, stacks, variants } from "./catalog";

function validateSlug(slug: string) {
  if (!liveSlugs.has(slug)) throw new BadRequestException("INVALID_EFFECT_SLUG");
}

function beijingDay() {
  return Math.floor((Date.now() + 8 * 3_600_000) / 86_400_000);
}

function parseCopy(body: unknown) {
  const { stack, variant, lang, requestId, browserId } = (body ?? {}) as Record<string, unknown>;
  if (
    !body || typeof body !== "object" || Object.keys(body).length !== (browserId === undefined ? 4 : 5) ||
    (browserId !== undefined && (typeof browserId !== "string" || !isUUID(browserId, "4"))) ||
    typeof stack !== "string" || !stacks.includes(stack) ||
    typeof variant !== "string" || !variants.includes(variant) ||
    (lang !== "zh" && lang !== "en") ||
    typeof requestId !== "string" || !isUUID(requestId, "4")
  ) throw new BadRequestException("INVALID_PROMPT_COPY");
  return { stack, variant, lang, requestId, browserId: browserId?.toLowerCase() };
}

type Total = { slug: string; count: number };
type CopyWindow = { attempts: number; writes: Map<string, Promise<Total>> };

@Injectable()
export class CopiesService {
  // One PM2 process. Keep only a bounded, short-lived window, never an event log.
  private readonly windows = new Map<string, CopyWindow>();
  // SQLite has a single writer. Queue before acquiring Prisma connections so
  // concurrent requests cannot exhaust the pool waiting for the write lock.
  private writeTail = Promise.resolve();
  private pendingMcp = 0;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async all() {
    const rows = await this.prisma.promptCopy.groupBy({ by: ["slug"], _sum: { effectiveCount: true } });
    const counts = Object.fromEntries(Array.from(liveSlugs, (slug) => [slug, 0]));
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
    const counts = { ...web };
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

  private enqueue(fn: (tx: Prisma.TransactionClient) => Promise<void>) {
    const transaction = this.writeTail.then(() => this.prisma.$transaction(fn));
    this.writeTail = transaction.catch(() => {});
    return transaction;
  }

  recordMcp(body: unknown) {
    if (this.pendingMcp >= 64) throw new HttpException("USAGE_BUSY", HttpStatus.TOO_MANY_REQUESTS);
    const { slug, stack, variant, lang, client, address } = (body ?? {}) as Record<string, unknown>;
    if (!body || typeof body !== "object" || Object.keys(body).length !== 6 ||
        typeof slug !== "string" || !liveSlugs.has(slug) ||
        typeof stack !== "string" || !stacks.includes(stack) ||
        typeof variant !== "string" || !variants.includes(variant) ||
        (lang !== "zh" && lang !== "en") ||
        typeof client !== "string" || !["codex", "cursor", "claude", "other"].includes(client) ||
        typeof address !== "string" || !isIP(address)) {
      throw new BadRequestException("INVALID_MCP_USAGE");
    }
    const dimensions = { slug, stack, variant, lang, client };
    const day = beijingDay();
    const marker = this.marker(day, slug, "mcp:" + client, address);
    this.pendingMcp++;
    return this.enqueue(async tx => {
      await tx.promptCopyDay.deleteMany({ where: { day: { lt: day } } });
      // The composite key survives process restarts and concurrent requests.
      const effectiveCount = await tx.$executeRaw`INSERT INTO "PromptCopyDay" ("day", "marker", "unclaimed")
        VALUES (${day}, ${marker}, false) ON CONFLICT ("day", "marker") DO NOTHING`;
      await tx.mcpPromptUse.upsert({
        where: { slug_stack_variant_lang_client: dimensions },
        create: { ...dimensions, count: 1, effectiveCount },
        update: { count: { increment: 1 }, effectiveCount: { increment: effectiveCount } },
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
  ): Promise<number> {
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
      if (!userId) return seen ? 0 : 1;
    }
    // Older clients and storage-blocked guests can report raw copies only.
    if (!userId) return 0;
    const account = { day, marker: marker("account", userId) };
    if (await tx.promptCopyDay.findUnique({ where: { day_marker: account } })) return 0;
    await tx.promptCopyDay.create({ data: account });
    return guestCredit ? 0 : 1;
  }

  record(slug: string, body: unknown, address: string, userId: string | null): Promise<Total> {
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
    const { requestId, browserId, ...dimensions } = parseCopy(body);
    const key = slug + ":" + requestId;
    const pending = entry.writes.get(key);
    if (pending) return pending.then(() => this.get(slug));

    // Use Beijing time at receipt, even when a write waits across midnight.
    const day = beijingDay();
    const where = { slug, ...dimensions };
    const transaction = this.enqueue(async (tx) => {
      const effectiveCount = await this.claimDay(tx, day, slug, userId, browserId);
      await tx.promptCopy.upsert({
        where: { slug_stack_variant_lang: where },
        create: { ...where, count: 1, effectiveCount },
        update: { count: { increment: 1 }, effectiveCount: { increment: effectiveCount } },
      });
    });
    const write = transaction.then(() => this.get(slug));
    entry.writes.set(key, write);
    return write;
  }
}
