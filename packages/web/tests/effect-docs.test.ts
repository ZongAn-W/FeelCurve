import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { flagshipSlugs } from "../content/effects/recommendations";
import { verificationSmokeChecks } from "../content/effects/verification-smoke";
import { livePromptModules } from "../content/effects/prompt-modules";
import {
  checkEffectDocs,
  effectIndexRows,
  renderReadmeCatalog,
  renderVerificationTable,
  verificationBatchSize,
  verificationLimit,
} from "../lib/effect-docs";
import { effectGuide } from "../lib/effect-guide";
import { SITE_URL } from "../lib/site-info";
import { dimensions, rateEffect } from "../scripts/effect-review";

test("effect review weights and grade thresholds are inclusive", () => {
  assert.deepEqual(dimensions.map(([, , weight]) => weight), [25, 25, 20, 15, 10, 5]);
  const cases: [number[], number, string][] = [
    [[5, 5, 5, 5, 4, 4], 97, "S"],
    [[5, 5, 4, 4, 4, 4], 90, "S"],
    [[5, 5, 4, 4, 4, 3], 89, "A"],
    [[4, 4, 4, 4, 4, 4], 80, "A"],
    [[4, 4, 4, 4, 4, 3], 79, "B"],
    [[4, 4, 3, 3, 3, 3], 70, "B"],
    [[4, 4, 3, 3, 3, 2], 69, "C"],
    [[3, 3, 3, 3, 3, 3], 60, "C"],
    [[3, 3, 3, 3, 3, 2], 59, "D"],
  ];
  for (const [scores, total, grade] of cases) {
    assert.deepEqual(rateEffect(scores), { total, grade, capped: false });
  }
});

test("craft and tuning limit grades without changing the weighted total", () => {
  for (const [index, grade] of ["D", "C", "B", "A"].entries()) {
    const craft = index + 1;
    assert.deepEqual(rateEffect([5, craft, 5, 5, 5, 5]), { total: 75 + craft * 5, grade, capped: true });
  }
  assert.deepEqual(rateEffect([5, 5, 3, 5, 5, 5]), { total: 92, grade: "A", capped: true });
  assert.deepEqual(rateEffect([5, 3, 3, 5, 5, 5]), { total: 82, grade: "B", capped: true });
  for (const invalid of [0, 6, 3.5, NaN]) {
    assert.throws(() => rateEffect([5, 5, invalid, 5, 5, 5]));
  }
  assert.throws(() => rateEffect([5, 5, 5, 5]));
});

test("the flagship block matches the current S tier with Magnetic Button first", () => {
  const review = readFileSync(new URL("../../../docs/effects/effect-product-review.md", import.meta.url), "utf8");
  const top = [...review.matchAll(/\/effects\/([a-z0-9-]+)\/spec\.ts\)\s*\|\s*S\s*\|/g)]
    .map(([, slug]) => slug);
  assert.ok(top.includes("magnetic-button"));
  assert.deepEqual(flagshipSlugs, ["magnetic-button", ...top.filter(slug => slug !== "magnetic-button")]);
});

test("effect index follows registry order with unique fixed archive ids", () => {
  const rows = effectIndexRows();
  assert.equal(rows.length, livePromptModules.length);
  assert.equal(new Set(rows.map((row) => row.slug)).size, rows.length);
  assert.equal(new Set(rows.map((row) => row.archiveId)).size, rows.length);
  for (const [index, row] of rows.entries()) {
    const { spec } = livePromptModules[index];
    assert.equal(row.position, index + 1);
    assert.equal(row.slug, spec.slug);
    assert.equal(row.zh, spec.name.zh);
    assert.equal(row.en, spec.name.en);
    assert.equal(row.status, spec.status);
    assert.equal(row.verified, spec.verified.status);
    assert.equal(row.scenarios, effectGuide(spec.slug).scenarios.length);
    assert.match(row.archiveId, /^\d{3}$/);
  }
});

test("effect ratings, offline page, index, README catalog, and verification table are in sync", () => {
  assert.deepEqual(
    checkEffectDocs(),
    [],
    "Run `npm run docs:effects --workspace @feelcurve/web` and commit the generated docs.",
  );
});

test("offline comparison groups match the four redesign records and keep the former D grades separate", () => {
  const docs = new URL("../../../docs/", import.meta.url);
  const page = readFileSync(new URL("effects/effect-product-review.html", docs), "utf8");
  const { rows } = JSON.parse(page.split('id="data">')[1].split("</script>")[0]) as {
    rows: { slug: string; previous?: number; previousGrade?: string; series?: string }[];
  };
  const comparisons = rows.filter((row) => row.previous != null);
  const formerD = comparisons.filter((row) => !row.series);
  assert.equal(formerD.length, 13);
  assert.ok(formerD.every((row) => row.previousGrade === "D"));
  const revisions = comparisons.filter((row) => row.series);
  assert.equal(revisions.length, 32);
  for (const series of ["motion-rework", "tactile-controls", "image-editing", "time-and-telemetry"]) {
    const record = readFileSync(new URL(`design/${series}.md`, docs), "utf8");
    const expected = [...record.matchAll(/^\| `([a-z0-9-]+)` ·/gm)].map((match) => match[1]);
    const actual = revisions.filter((row) => row.series === series).map((row) => row.slug);
    assert.equal(expected.length, 8);
    assert.deepEqual(actual.sort(), expected.sort());
  }
});

test("README catalog lists every live effect exactly once under its group", () => {
  const catalog = renderReadmeCatalog();
  assert.ok(catalog.includes(`| 分类 | ${livePromptModules.length} 个可试玩的动效 |`));
  for (const { spec } of livePromptModules) {
    const link = `[${spec.name.zh}](${SITE_URL}/effects/${spec.slug})`;
    assert.equal(catalog.split(link).length - 1, 1, spec.slug);
  }
  assert.ok(catalog.includes(`${SITE_URL}/effects/nav-indicator?ink=1`));
});

test("verification table numbers the first forty live effects from registry order", () => {
  const rows = renderVerificationTable().split("\n").slice(2);
  assert.equal(rows.length, Math.ceil(verificationLimit / verificationBatchSize));
  assert.ok(rows[0].startsWith("| 01–05 |"));
  assert.ok(rows.at(-1)?.startsWith("| 36–40 |"));
  for (const { spec } of livePromptModules.slice(0, verificationLimit)) {
    assert.ok(rows.some((row) => row.includes(verificationSmokeChecks[spec.slug] ?? spec.checklist.zh[0])));
  }
});

test("verification smoke overrides only reference live effects", () => {
  const live = new Set(livePromptModules.map(({ spec }) => spec.slug));
  for (const slug of Object.keys(verificationSmokeChecks)) {
    assert.ok(live.has(slug), slug);
  }
});
