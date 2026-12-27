import { BadRequestException, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { isUUID } from "class-validator";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs, stacks, variants } from "./catalog";

function validateSlug(slug: string) {
  if (!liveSlugs.has(slug)) throw new BadRequestException("INVALID_EFFECT_SLUG");
}

function parseCopy(body: unknown) {
  const { stack, variant, lang, requestId } = (body ?? {}) as Record<string, unknown>;
  if (
    !body || typeof body !== "object" || Object.keys(body).length !== 4 ||
    typeof stack !== "string" || !stacks.includes(stack) ||
    typeof variant !== "string" || !variants.includes(variant) ||
    (lang !== "zh" && lang !== "en") ||
    typeof requestId !== "string" || !isUUID(requestId, "4")
  ) throw new BadRequestException("INVALID_PROMPT_COPY");
  return { stack, variant, lang, requestId };
}

type Total = { slug: string; count: number };
type CopyWindow = { attempts: number; writes: Map<string, Promise<Total>> };

@Injectable()
export class CopiesService {
  // One PM2 process. Keep only a bounded, short-lived window, never an event log.
  private readonly windows = new Map<string, CopyWindow>();

  constructor(private readonly prisma: PrismaService) {}

  async all() {
    const rows = await this.prisma.promptCopy.groupBy({ by: ["slug"], _sum: { count: true } });
    const counts = Object.fromEntries(Array.from(liveSlugs, (slug) => [slug, 0]));
    for (const row of rows) {
      if (liveSlugs.has(row.slug)) counts[row.slug] = row._sum.count ?? 0;
    }
    return { counts };
  }

  async get(slug: string): Promise<Total> {
    validateSlug(slug);
    const result = await this.prisma.promptCopy.aggregate({ where: { slug }, _sum: { count: true } });
    return { slug, count: result._sum.count ?? 0 };
  }

  record(slug: string, body: unknown, address: string): Promise<Total> {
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
    const { requestId, ...dimensions } = parseCopy(body);
    const key = slug + ":" + requestId;
    const pending = entry.writes.get(key);
    if (pending) return pending.then(() => this.get(slug));

    // Reserve the ID before yielding. SQLite increments even on concurrent first writes.
    const where = { slug, ...dimensions };
    const write = this.prisma.promptCopy.upsert({
      where: { slug_stack_variant_lang: where },
      create: { ...where, count: 1 },
      update: { count: { increment: 1 } },
    }).then(() => this.get(slug));
    entry.writes.set(key, write);
    return write;
  }
}
