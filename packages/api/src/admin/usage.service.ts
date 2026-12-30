import { BadRequestException, Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs } from "../copies/catalog";
import { assertKnownQuery, queryString, resolveRange } from "./range";
import { LANGS, MCP_CLIENTS, SOURCES, STACKS, SURFACES, VARIANTS, parseOptionalBoolean, parseOptionalEnum, parseOptionalText, parsePaging, parseSort, toNum } from "./shared";

export const USAGE_SORTS = ["occurredAt"] as const;

@Injectable()
export class UsageService {
  constructor(private readonly prisma: PrismaService) {}

  buildWhere(query: Record<string, unknown>): Prisma.UsageEventWhereInput {
    assertKnownQuery(query, [
      "range", "from", "to", "slug", "source", "client", "surface", "country", "region",
      "stack", "variant", "lang", "effective", "authenticated", "sort", "order", "page", "pageSize",
    ]);
    const range = resolveRange(query);
    const where: Prisma.UsageEventWhereInput = { day: { gte: range.fromDay, lte: range.toDay } };
    const slug = parseOptionalEnum(query.slug, Array.from(liveSlugs), "slug");
    if (slug) where.slug = slug;
    const source = parseOptionalEnum(query.source, SOURCES, "source");
    if (source) where.source = source;
    const client = parseOptionalEnum(query.client, MCP_CLIENTS, "client");
    if (client) where.client = client;
    const surface = parseOptionalEnum(query.surface, SURFACES, "surface");
    if (surface) where.surface = surface;
    const stack = parseOptionalEnum(query.stack, STACKS, "stack");
    if (stack) where.stack = stack;
    const variant = parseOptionalEnum(query.variant, VARIANTS, "variant");
    if (variant) where.variant = variant;
    const lang = parseOptionalEnum(query.lang, LANGS, "lang");
    if (lang) where.lang = lang;
    const countryRaw = parseOptionalText(query.country, "country", 40);
    if (countryRaw) {
      if (countryRaw === "unknown") where.country = null;
      else if (/^[A-Z]{2}$/.test(countryRaw)) where.country = countryRaw;
      else throw new BadRequestException("INVALID_COUNTRY");
    }
    const regionRaw = parseOptionalText(query.region, "region", 80);
    if (regionRaw) {
      if (regionRaw === "unknown") where.region = null;
      else where.region = regionRaw;
    }
    const effective = parseOptionalBoolean(query.effective, "effective");
    if (effective !== undefined) where.effective = effective;
    const authenticated = parseOptionalBoolean(query.authenticated, "authenticated");
    if (authenticated !== undefined) where.authenticated = authenticated;
    return where;
  }

  async list(query: Record<string, unknown>) {
    const where = this.buildWhere(query);
    const range = resolveRange(query);
    const { sort, order } = parseSort(query, USAGE_SORTS, "occurredAt");
    const paging = parsePaging(query, 25, 100);
    const grouped = this.prisma.usageEvent.groupBy({ by: ["effective"], where, _count: { _all: true } });
    const [rows, counts] = await this.prisma.$transaction([
      this.prisma.usageEvent.findMany({
        where,
        orderBy: [{ occurredAt: order }, { id: order }],
        skip: paging.skip,
        take: paging.take,
      }),
      grouped,
    ]);
    const effectiveCount = counts.find((row) => row.effective)?._count._all ?? 0;
    const excluded = counts.find((row) => !row.effective)?._count._all ?? 0;
    const total = effectiveCount + excluded;
    return {
      range,
      rows: rows.map((row) => this.serialize(row)),
      total, page: paging.page, pageSize: paging.pageSize, totalPages: Math.ceil(total / paging.pageSize),
      summary: { raw: total, effective: effectiveCount, duplicates: excluded },
      updatedAt: new Date().toISOString(),
    };
  }

  serialize(row: {
    id: string; occurredAt: Date; day: number; slug: string; source: string; surface: string | null; client: string | null;
    stack: string; variant: string; lang: string; country: string | null; region: string | null; city: string | null;
    deviceType: string | null; browser: string | null; os: string | null; authenticated: boolean; effective: boolean;
    dedupReason: string;
  }) {
    return {
      id: row.id,
      occurredAt: row.occurredAt.toISOString(),
      day: row.day,
      slug: row.slug,
      source: row.source,
      surface: row.surface,
      client: row.client,
      stack: row.stack,
      variant: row.variant,
      lang: row.lang,
      country: row.country,
      region: row.region,
      city: row.city,
      deviceType: row.deviceType,
      browser: row.browser,
      os: row.os,
      authenticated: row.authenticated,
      effective: row.effective,
      dedupReason: row.dedupReason,
    };
  }

  /** Cursor-paginated iteration for exports, bounded by maxRows. */
  async *iterate(where: Prisma.UsageEventWhereInput, order: "asc" | "desc", maxRows: number, batchSize = 500) {
    let cursorId: string | undefined;
    let yielded = 0;
    while (yielded < maxRows) {
      const take = Math.min(batchSize, maxRows - yielded);
      const rows = await this.prisma.usageEvent.findMany({
        where,
        orderBy: [{ occurredAt: order }, { id: order }],
        take,
        ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
      });
      if (!rows.length) break;
      for (const row of rows) yield row;
      yielded += rows.length;
      cursorId = rows[rows.length - 1].id;
      if (rows.length < take) break;
    }
  }
}
