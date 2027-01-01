export const dimensions = [
  ["应用广度", "Versatility", 25],
  ["制作精良度", "Craft", 25],
  ["调参丰富度", "Tunability", 20],
  ["视觉吸引力", "Visual appeal", 15],
  ["创意与辨识度", "Originality", 10],
  ["接入便利性", "Ease of integration", 5],
] as const;
export const grades = ["S", "A", "B", "C", "D"] as const;
export type Rating = { scores: number[]; scene: string; notes: [string, string] };
export type ReviewRow = {
  number: number;
  slug: string;
  rating: Rating | null;
  ratingRev: number;
  name: { zh: string; en: string };
  count: number;
  reviewedAt: string | null;
};

export function rateEffect(scores: number[]) {
  if (scores.length !== 6 || scores.some((n) => !Number.isInteger(n) || n < 1 || n > 5))
    throw Error("Expected six integer ratings from 1 to 5");
  const total = scores.reduce((sum, n, i) => sum + (n * dimensions[i][2]) / 5, 0);
  const raw = [90, 80, 70, 60, 0].findIndex((n) => total >= n);
  const rank = Math.max(raw, 5 - scores[1], scores[2] < 4 ? 1 : 0);
  return { total, grade: grades[rank], capped: rank > raw };
}

const escapeCell = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("|", "&#124;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replace(/\r?\n/g, "&#10;");
const unescapeCell = (s: string) =>
  s
    .replaceAll("&#10;", "\n")
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&#124;", "|")
    .replaceAll("&amp;", "&");
type Ranked = { number: number; result: { grade: string; total: number } | null };
export function compareRatings(a: Ranked, b: Ranked) {
  const rank = (item: Ranked) =>
    item.result ? grades.findIndex((g) => g === item.result?.grade) : grades.length;
  return rank(a) - rank(b) || (b.result?.total ?? 0) - (a.result?.total ?? 0) || a.number - b.number;
}
export function exportReviews(rows: ReviewRow[]) {
  const sorted = rows
    .map((r) => ({ ...r, result: r.rating ? rateEffect(r.rating.scores) : null }))
    .sort(compareRatings);
  return [
    "# FeelCurve 动效评级 / Effect reviews",
    "<!-- feelcurve:ratings:1 -->",
    "",
    "V2 · 1–5 · " + dimensions.map(([zh, en, n]) => zh + " / " + en + " " + n + "%").join(" · "),
    "S ≥ 90 · A ≥ 80 · B ≥ 70 · C ≥ 60 · D < 60",
    "制作 1–5 分对应等级上限 D/C/B/A/S。调参低于 4 分最高 A。﹡ 表示降档。",
    "Craft scores 1–5 cap grades at D/C/B/A/S. Tunability below 4 caps the grade at A. ﹡ indicates a cap.",
    grades.map((g) => g + " " + sorted.filter((r) => r.result?.grade === g).length).join(" · ") +
      " · 未评级 / Unrated " +
      sorted.filter((r) => !r.rating).length,
    "",
    "<!-- review:rows -->",
    "| 编号 | slug | 名称 | Name | 等级 | 总分 | 广度 | 制作 | 调参 | 视觉 | 创意 | 接入 | 参数 | 典型场景 | 评分依据 | Review | 评级时间 | 版本 |",
    "|" + " --- |".repeat(18),
    ...sorted.map(
      ({ number, slug, name, rating, result, count, reviewedAt, ratingRev }) =>
        "| " +
        [
          String(number).padStart(3, "0"),
          slug,
          name.zh,
          name.en,
          result ? result.grade + (result.capped ? "﹡" : "") : "",
          result?.total ?? "",
          ...(rating?.scores ?? Array(6).fill("")),
          count,
          rating?.scene ?? "",
          ...(rating?.notes ?? ["", ""]),
          reviewedAt ?? "",
          ratingRev,
        ]
          .map((v) => escapeCell(String(v)))
          .join(" | ") +
        " |",
    ),
    "<!-- /review:rows -->",
    "",
  ].join("\n");
}

export function parseReviews(md: string) {
  const custom = md.includes("<!-- feelcurve:ratings:1 -->");
  const blocks = md.split("<!-- review:rows -->");
  if (
    blocks.length !== 2 ||
    blocks[1].split("<!-- /review:rows -->").length !== 2 ||
    (!custom && !md.includes("动效评级 · V2"))
  )
    throw Error("INVALID_FORMAT");
  const seen = new Set<string>();
  const rows: { number: number; slug: string; rating: Rating | null; revision?: number; line: number }[] = [];
  const lines = blocks[1].split("<!-- /review:rows -->")[0].split(/\r?\n/);
  const offset = blocks[0].split("\n").length;
  for (const [i, raw] of lines.entries()) {
    const line = i + offset;
    const s = raw.trim();
    if (!s || s.startsWith("### ") || s.startsWith("本轮没有") || /^\|\s*(编号|:?-+)/.test(s)) continue;
    const cells = s
      .split("|")
      .slice(1, -1)
      .map((x) => unescapeCell(x.trim()));
    const [id, link] = cells;
    const slug = custom ? link : link?.match(/\(.*\/effects\/([a-z0-9-]+)\/spec\.ts\)$/)?.[1];
    if (
      !s.startsWith("|") ||
      !s.endsWith("|") ||
      cells.length !== (custom ? 18 : 13) ||
      !/^\d+$/.test(id) ||
      !slug ||
      !/^[a-z0-9-]+$/.test(slug) ||
      (custom && !/^\d+$/.test(cells[17]))
    )
      throw Error("INVALID_ROW " + line);
    if (seen.has("n" + Number(id)) || seen.has("s" + slug)) throw Error("DUPLICATE " + line);
    seen.add("n" + Number(id));
    seen.add("s" + slug);
    const scores = cells.slice(custom ? 6 : 4, custom ? 12 : 10);
    const scene = cells[custom ? 13 : 11];
    const notes = custom ? cells.slice(14, 16) : cells[12].split("<br>");
    let rating: Rating | null = null;
    if (scores.some(Boolean) || scene || notes.some(Boolean)) {
      if (
        !scores.every((x) => /^[1-5]$/.test(x)) ||
        !scene ||
        notes.length !== 2 ||
        notes.some((n) => !n.trim())
      )
        throw Error("INVALID_SCORE " + line);
      rating = { scores: scores.map(Number), scene, notes: [notes[0], notes[1]] };
    }
    rows.push({ number: Number(id), slug, rating, revision: custom ? Number(cells[17]) : undefined, line });
  }
  if (!rows.length) throw Error("EMPTY_FILE");
  return rows;
}
