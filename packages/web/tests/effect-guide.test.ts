import assert from "node:assert/strict";
import test from "node:test";
import { guides } from "../content/effects/guides";
import { livePromptModules } from "../content/effects/prompt-modules";
import { effectGuide } from "../lib/effect-guide";

test("each live effect has bilingual guidance and distinct, reachable recommendations", () => {
  const specs = new Map(livePromptModules.map(({ spec }) => [spec.slug, spec]));
  assert.deepEqual(Object.keys(guides).sort(), [...specs.keys()].sort());
  assert.throws(() => effectGuide("missing"));
  for (const [slug, spec] of specs) {
    const guide = effectGuide(slug);
    assert.equal(guide.scenarios.length, 2);
    assert.ok(guide.notes.length >= 2 && guide.notes.length <= 4);
    assert.equal(guide.param.kind, "number");
    assert.ok(spec.params.includes(guide.param));
    const targets = guide.related.map(r => r.slug);
    assert.ok(targets.length === 2 || targets.length === 3);
    assert.equal(new Set([slug, ...targets]).size, targets.length + 1);
    for (const rec of guide.related) assert.deepEqual(rec.name, specs.get(rec.slug)?.name);
    for (const text of [...guide.scenarios, guide.limit, guide.tip, ...guide.notes, ...guide.related.map(r => r.reason)]) {
      assert.match(text.zh, /\p{Script=Han}/u, slug);
      assert.match(text.en, /[a-z]/i, slug);
      assert.doesNotMatch(text.en, /\p{Script=Han}|\b(?:colour|centre|cancelled|towards|neighbour)\b|—/u);
      assert.doesNotMatch(text.zh, /不是.+而是|——/);
    }
  }
});
