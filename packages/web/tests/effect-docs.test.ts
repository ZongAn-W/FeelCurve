import assert from "node:assert/strict";
import test from "node:test";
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

test("generated effect index, README catalog, and verification table are in sync", () => {
  assert.deepEqual(
    checkEffectDocs(),
    [],
    "Run `npm run docs:effects --workspace @feelcurve/web` and commit the generated docs.",
  );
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
