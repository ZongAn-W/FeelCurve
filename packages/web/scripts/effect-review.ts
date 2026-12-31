import { livePromptModules } from "../content/effects/prompt-modules";

export const dimensions = [
  ["应用广度", "Versatility", 25],
  ["制作精良度", "Craft", 25],
  ["调参丰富度", "Tunability", 20],
  ["视觉吸引力", "Visual appeal", 15],
  ["创意与辨识度", "Originality", 10],
  ["接入便利性", "Ease of integration", 5],
] as const;

const bands = [
  ["S", 90, "旗舰", "Flagship"],
  ["A", 80, "精品", "Excellent"],
  ["B", 70, "优质", "Good"],
  ["C", 60, "待打磨", "Needs polish"],
  ["D", 0, "优先复评", "Revisit first"],
] as const;

export function rateEffect(scores: number[]) {
  if (scores.length !== dimensions.length ||
      scores.some((n) => !Number.isInteger(n) || n < 1 || n > 5)) {
    throw new Error("Expected six integer ratings from 1 to 5");
  }
  const total = scores.reduce((sum, n, i) => sum + n * dimensions[i][2] / 5, 0);
  const [, craft, tuning] = scores;
  const raw = bands.findIndex(([, min]) => total >= min);
  // Craft 1, 2, 3, 4, 5 permits D, C, B, A, S respectively.
  const rank = Math.max(raw, 5 - craft, tuning < 4 ? 1 : 0);
  return { total, grade: bands[rank][0], capped: rank > raw };
}

function replaceRegion(source: string, name: string, body: string) {
  const start = `<!-- review:${name} -->`;
  const end = `<!-- /review:${name} -->`;
  const a = source.indexOf(start);
  const b = source.indexOf(end);
  if (a < 0 || b <= a) throw new Error(`Missing review markers for ${name}`);
  return source.slice(0, a + start.length) + "\n" + body + "\n" + source.slice(b);
}

// Keep the editorial scores and notes in Markdown. Only derived fields are rebuilt.
export function buildReview(markdown: string, page: string) {
  const specs = new Map(livePromptModules.map(({ spec }) => [spec.slug, spec]));
  const ids = new Set<string>();
  const rows = [];
  const retired = [];
  const [current, history] = markdown.split("## 历史评分");
  if (!history) throw new Error("Missing review history");
  // The before/after table records the original V2 scores, independent of later reviews.
  const previous = new Map<string, number>();
  const upgrades = /\]\(effect-product-review\.html#r(\d{3})\)\s*\|\s*D\s+(\d+)\s*\|/g;
  for (const [, id, score] of current.matchAll(upgrades)) {
    if (previous.has(id)) throw new Error(`Duplicate upgrade record for ${id}`);
    previous.set(id, Number(score));
  }
  for (const line of markdown.split("\n")) {
    const id = /^\|\s*(\d{3})\s*\|/.exec(line)?.[1];
    if (!id) continue;
    if (ids.has(id)) throw new Error(`Archive number ${id} is already in use`);
    ids.add(id);
  }

  for (const line of current.split("\n").filter((l) => /^\|\s*\d/.test(l))) {
    const cells = line.split("|").slice(1, -1).map((s) => s.trim());
    const [id, link] = cells;
    const slug = /\(\.\.\/\.\.\/packages\/web\/content\/effects\/([a-z0-9-]+)\/spec\.ts\)$/.exec(link)?.[1];
    const spec = slug && specs.get(slug);
    const notes = cells[12]?.split("<br>");
    if (!spec || !ids.has(id) || cells.length !== 13 || !cells[11] ||
        notes?.length !== 2 || notes.some((s) => !s.trim())) {
      throw new Error(`Invalid or duplicate review row ${id}: ${line}`);
    }
    specs.delete(spec.slug);
    const scores = cells.slice(4, 10).map(Number);
    const params = spec.params.map((p) => p.label);
    const result = rateEffect(scores);
    const row = [
      id, `[${spec.name.zh}](../../packages/web/content/effects/${spec.slug}/spec.ts)`,
      result.grade + (result.capped ? "﹡" : ""), result.total, ...scores,
      params.length, cells[11], cells[12],
    ];
    rows.push({
      id, slug: spec.slug, name: spec.name, scores, ...result, params, scene: cells[11],
      previous: previous.get(id), notes, line: `| ${row.join(" | ")} |`,
    });
  }
  if (specs.size) throw new Error(`Missing reviews for ${[...specs.keys()].join(", ")}`);
  const filmstrip = page.match(/<script id="frames" type="application\/json">([\s\S]*?)<\/script>/);
  if (!filmstrip) throw new Error("Missing comparison frames in the offline review");
  const frames: Record<string, string[]> = JSON.parse(filmstrip[1]);
  for (const row of rows) {
    const strip = frames[row.slug];
    if (row.previous == null && !strip) continue;
    if (row.previous == null || !Array.isArray(strip) || strip.length !== 3 || strip.some((src) => !src)) {
      throw new Error(`Check the upgrade record and comparison frames for ${row.slug}`);
    }
  }
  for (const line of history.split("\n").filter((l) => /^\|\s*\d/.test(l))) {
    const [, id, name, score, action] = line.split("|").map((s) => s.trim());
    retired.push({ id, name, score, action });
  }

  rows.sort((a, b) => b.total - a.total || Number(a.id) - Number(b.id));
  const summary = [
    `**共 ${rows.length} 项**，另有 ${retired.length} 个历史入口。评级用于选型和安排打磨顺序，评级变化不影响收录状态。`,
    "",
    "| 等级 | 分数段 | 数量 | 占比 |",
    "| --- | ---: | ---: | ---: |",
  ];
  const table = [];
  for (const [i, [grade, min, title]] of bands.entries()) {
    const group = rows.filter((r) => r.grade === grade);
    const range = i === 4 ? "低于 60" : `${min}–${i === 0 ? 100 : bands[i-1][1] - 1}`;
    summary.push(`| [${grade} · ${title}](#${grade.toLowerCase()}-级${title}) | ${range} | ${group.length} | ${(100 * group.length / rows.length).toFixed(1)}% |`);
    table.push(`### ${grade} 级${title}`, "");
    if (!group.length) {
      table.push(`本轮没有 ${grade} 级动效。`, "");
      continue;
    }
    table.push(
      "| 编号 | 动效 | 等级 | 总分 | 广度 | 制作 | 调参 | 视觉 | 创意 | 接入 | 参数 | 典型场景 | 评分依据 / Review |",
      "| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |",
      ...group.map(({ line }) => line), "",
    );
  }
  const updated = replaceRegion(markdown, "summary", "\n" + summary.join("\n") + "\n");
  const data = { dimensions, bands, retired, rows: rows.map(({ line, ...row }) => row) };
  // Do not interpret notes or labels as HTML, even inside a script data block.
  const json = JSON.stringify(data).replaceAll("<", "\\u003c").replaceAll("},{\"id\"", "},\n{\"id\"");
  return {
    markdown: replaceRegion(updated, "rows", "\n" + table.join("\n")),
    page: replaceRegion(page, "data", `<script type="application/json" id="data">\n${json}\n</script>`),
  };
}
