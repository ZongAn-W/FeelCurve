import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { livePromptModules } from "../content/effects/prompt-modules";
import { verificationSmokeChecks } from "../content/effects/verification-smoke";
import { buildReview } from "../scripts/effect-review";
import { effectGroups, getEffectGroup } from "./effect-catalog";
import { effectGuide } from "./effect-guide";
import { SITE_URL } from "./site-info";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const REVIEW_FILE = "docs/effects/effect-product-review.md";
const REVIEW_PAGE = "docs/effects/effect-product-review.html";
const INDEX_FILE = "docs/effects/effect-index.md";
const README_FILE = "README.md";
const VERIFICATION_FILE = "docs/operations/verification.md";

const README_START = "<!-- effect-catalog:start -->";
const README_END = "<!-- effect-catalog:end -->";
const VERIFICATION_START = "<!-- effect-verification:start -->";
const VERIFICATION_END = "<!-- effect-verification:end -->";

export const verificationLimit = 40;
export const verificationBatchSize = 5;

export type EffectDocOutput = {
  file: string;
  content: string;
};

function rootFile(file: string) {
  return path.join(ROOT, file);
}

function readRootFile(file: string) {
  return readFileSync(rootFile(file), "utf8").replaceAll("\r\n", "\n");
}

function cell(value: string) {
  return value.replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}

function sentence(value: string) {
  const text = value.replace(/\s+/g, " ").trim();
  return /[。.!?！？]$/.test(text) ? text : `${text}。`;
}

function archiveIds(): Map<string, string> {
  const text = readRootFile(REVIEW_FILE);
  const rowPattern = /^\|\s*(\d{3})\s*\|\s*\[[^\]]+\]\(\.\.\/\.\.\/packages\/web\/content\/effects\/([a-z0-9-]+)\/spec\.ts\)\s*\|/gm;
  const bySlug = new Map<string, string>();
  const byId = new Map<string, string>();
  for (const match of text.matchAll(rowPattern)) {
    const [, id, slug] = match;
    if (bySlug.has(slug)) throw new Error(`Duplicate fixed archive row for ${slug} in ${REVIEW_FILE}`);
    const previous = byId.get(id);
    if (previous) throw new Error(`Fixed archive id ${id} is used by both ${previous} and ${slug} in ${REVIEW_FILE}`);
    bySlug.set(slug, id);
    byId.set(id, slug);
  }
  for (const { spec } of livePromptModules) {
    if (!bySlug.has(spec.slug)) {
      throw new Error(`Missing fixed archive id for live effect ${spec.slug} in ${REVIEW_FILE}`);
    }
  }
  return bySlug;
}

function groupLabel(group: ReturnType<typeof getEffectGroup>) {
  return effectGroups.find(({ id }) => id === group)!.label.zh;
}

export function effectIndexRows() {
  const ids = archiveIds();
  return livePromptModules.map(({ spec }, index) => {
    const group = getEffectGroup(spec);
    return {
      position: index + 1,
      archiveId: ids.get(spec.slug)!,
      slug: spec.slug,
      zh: spec.name.zh,
      en: spec.name.en,
      group,
      groupLabel: groupLabel(group),
      status: spec.status,
      verified: spec.verified.status,
      scenarios: effectGuide(spec.slug).scenarios.length,
      specPath: `content/effects/${spec.slug}/spec.ts`,
    };
  });
}

export function renderEffectIndex() {
  const rows = effectIndexRows();
  const lines = [
    "<!-- 由 packages/web/scripts/generate-effect-docs.ts 生成，请勿手动修改。 -->",
    "# 动效索引",
    "",
    "[文档导航](../index.md) · [动效管理](effect-management.md) · [动效目录](../../README.md#动效目录) · [动效评级](effect-product-review.md)",
    "",
    `共 ${rows.length} 项线上动效，按 [registry.ts](../../packages/web/content/effects/registry.ts) 的注册顺序排列。目录位次随注册顺序变化；固定档案号来自[动效评级](effect-product-review.md)，重排或下线后都保留。`,
    "",
    "`status` 和 `verified` 直接来自规格源文件。`verified` 为 `pending` 表示仍待真实项目实测，场景数来自该动效的接入指南。",
    "",
    "| 目录位次 | 固定档案号 | slug | 中文名 | English name | 分组 | 状态 | 实测状态 | 场景数 | 规格 |",
    "| ---: | --- | --- | --- | --- | --- | --- | --- | ---: | --- |",
    ...rows.map((row) => (
      `| ${row.position} | ${row.archiveId} | \`${row.slug}\` | ${cell(row.zh)} | ${cell(row.en)} | ${cell(row.groupLabel)} | ${row.status} | ${row.verified} | ${row.scenarios} | [spec.ts](../../packages/web/${row.specPath}) |`
    )),
  ];
  return `${lines.join("\n")}\n`;
}

function readmeExtras(slug: string) {
  if (slug === "nav-indicator") {
    return `（[墨滴相连预设](${SITE_URL}/effects/nav-indicator?ink=1)）`;
  }
  return "";
}

export function renderReadmeCatalog() {
  const lines = [
    `| 分类 | ${livePromptModules.length} 个可试玩的动效 |`,
    "| --- | --- |",
  ];
  for (const group of effectGroups) {
    if (group.id === "all") continue;
    const items = livePromptModules
      .filter(({ spec }) => getEffectGroup(spec) === group.id)
      .map(({ spec }) => `[${spec.name.zh}](${SITE_URL}/effects/${spec.slug})${readmeExtras(spec.slug)}`);
    lines.push(`| **${group.label.zh}** | ${items.join(" · ")} |`);
  }
  return lines.join("\n");
}

function verificationText(slug: string, fallback: string) {
  return sentence(verificationSmokeChecks[slug] ?? fallback);
}

export function renderVerificationTable() {
  const selected = livePromptModules.slice(0, verificationLimit);
  if (selected.length < verificationLimit) {
    throw new Error(`${VERIFICATION_FILE} expects ${verificationLimit} live effects, found ${selected.length}`);
  }
  const liveSlugs = new Set(livePromptModules.map(({ spec }) => spec.slug));
  for (const slug of Object.keys(verificationSmokeChecks)) {
    if (!liveSlugs.has(slug)) {
      throw new Error(`verification-smoke.ts references non-live effect ${slug}`);
    }
  }
  const lines = [
    "| 范围 | 操作与预期结果 |",
    "| --- | --- |",
  ];
  for (let start = 0; start < selected.length; start += verificationBatchSize) {
    const batch = selected.slice(start, start + verificationBatchSize);
    const first = String(start + 1).padStart(2, "0");
    const last = String(start + batch.length).padStart(2, "0");
    const checks = batch
      .map(({ spec }) => verificationText(spec.slug, spec.checklist.zh[0]))
      .join("");
    lines.push(`| ${first}–${last} | ${cell(checks)} |`);
  }
  return lines.join("\n");
}

function replaceBlock(source: string, startMarker: string, endMarker: string, body: string, file: string) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker);
  if (start < 0 || end < 0 || end < start) {
    throw new Error(`${file} is missing generated-block markers`);
  }
  return source.slice(0, start + startMarker.length) + "\n" + body + "\n" + source.slice(end);
}

export function buildEffectDocs(): EffectDocOutput[] {
  const readme = readRootFile(README_FILE);
  const verification = readRootFile(VERIFICATION_FILE);
  const review = buildReview(readRootFile(REVIEW_FILE), readRootFile(REVIEW_PAGE));
  return [
    { file: REVIEW_FILE, content: review.markdown },
    { file: REVIEW_PAGE, content: review.page },
    { file: INDEX_FILE, content: renderEffectIndex() },
    {
      file: README_FILE,
      content: replaceBlock(readme, README_START, README_END, renderReadmeCatalog(), README_FILE),
    },
    {
      file: VERIFICATION_FILE,
      content: replaceBlock(
        verification,
        VERIFICATION_START,
        VERIFICATION_END,
        renderVerificationTable(),
        VERIFICATION_FILE,
      ),
    },
  ];
}

export function checkEffectDocs() {
  return buildEffectDocs()
    .filter(({ file, content }) => {
      const target = rootFile(file);
      return (
        !existsSync(target) ||
        readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== content
      );
    })
    .map(({ file }) => file);
}

export function writeEffectDocs() {
  const changed: string[] = [];
  for (const { file, content } of buildEffectDocs()) {
    const target = rootFile(file);
    if (
      existsSync(target) &&
      readFileSync(target, "utf8").replaceAll("\r\n", "\n") === content
    )
      continue;
    writeFileSync(target, content);
    changed.push(file);
  }
  return changed;
}
