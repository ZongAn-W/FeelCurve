import { Prisma } from "@prisma/client";
import { liveSlugs } from "../copies/catalog";
import type { PrismaService } from "../prisma/prisma.service";
import { assertKnownQuery, resolveRange } from "./range";
import { parseOptionalEnum, STACKS, toNum, type Numeric } from "./shared";

type ComboRow = {
  source: string;
  stack: string;
  variant: string;
  lang: string;
  raw: Numeric;
  effective: Numeric;
};

/** The table, distributions, and CSV use the same filters, counts, and row order. */
export async function loadStackCombos(prisma: PrismaService, query: Record<string, unknown>) {
  assertKnownQuery(query, ["range", "from", "to", "source", "slug", "stack"]);
  const range = resolveRange(query);
  const source = parseOptionalEnum(query.source, ["all", "web", "mcp"], "source") ?? "all";
  const slug = parseOptionalEnum(query.slug, Array.from(liveSlugs), "slug") ?? null;
  const stack = parseOptionalEnum(query.stack, STACKS, "stack") ?? null;

  // Cumulative counters already include any retained detail events.
  const usage = range.isAll
    ? Prisma.sql`
        SELECT 'web' AS source, slug, stack, variant, lang, count AS raw, effectiveCount AS effective FROM PromptCopy
        UNION ALL
        SELECT 'mcp' AS source, slug, stack, variant, lang, count AS raw, effectiveCount AS effective FROM McpPromptUse`
    : Prisma.sql`
        SELECT source, slug, stack, variant, lang, 1 AS raw, effective
        FROM UsageEvent WHERE day BETWEEN ${range.fromDay} AND ${range.toDay}`;
  const rows = await prisma.$queryRaw<ComboRow[]>`
    SELECT source, stack, variant, lang, SUM(raw) AS raw, SUM(effective) AS effective
    FROM (${usage})
    WHERE source IN ('web', 'mcp')
      ${source === "all" ? Prisma.empty : Prisma.sql`AND source = ${source}`}
      ${slug === null ? Prisma.empty : Prisma.sql`AND slug = ${slug}`}
      ${stack === null ? Prisma.empty : Prisma.sql`AND stack = ${stack}`}
    GROUP BY source, stack, variant, lang
    ORDER BY raw DESC, effective DESC, source, stack, variant, lang`;
  const combos = rows.map((row) => ({ ...row, raw: toNum(row.raw), effective: toNum(row.effective) }));
  return { range, source, slug, stack, combos };
}
