import test from "node:test";
import assert from "node:assert/strict";
import { livePromptModules } from "../content/effects/prompt-modules";
import { effectPresets, matchPreset, presetOverrides } from "../content/effects/presets";
import { defaultParams, normalizeParams, PROMPT_STACKS, VARIANTS } from "../content/effects/types";
import { readEffectPageState } from "../lib/effect-url";
import { exportAll, exportFile, publicEffectSpec, publicEffectUrl } from "../lib/effect-export";
import { effectResponse } from "../lib/effect-response";
import { SITE_URL } from "../lib/site-info";

const get = (slug: string) => livePromptModules.find(m => m.spec.slug === slug)!;
test("reject invalid overrides before snapping and detect duplicate presets", () => {
  const { spec } = get("magnetic-button");
  const [left, right] = presetOverrides[spec.slug];
  for (const params of [{ unknown: 2 }, { glow: 1 }, { pull: false }, { pull: 40 },
    { pull: 8.1 }, { pull: NaN }, { pull: 16 }, right.params]) {
    assert.throws(() => effectPresets(spec, [{ ...left, params }, right]));
  }
  for (const id of ["", "default", right.id]) {
    assert.throws(() => effectPresets(spec, [{ ...left, id }, right]));
  }
  const bold = effectPresets(spec)[2];
  assert.equal(matchPreset(spec, { pull: 32 }), undefined);
  assert.equal(matchPreset(spec, { ...bold.params, pull: 31 }), undefined);
  assert.equal(matchPreset(spec, { ...bold.params, pull: 32 })?.id, "bold");
  assert.equal(matchPreset(spec, {})?.params.pull, 16);
  const hold = get("hold-to-delete").spec;
  for (const p of effectPresets(hold)) assert.equal(p.params.holdMs, defaultParams(hold).holdMs);
  assert.deepEqual(effectPresets(get("range-slider").spec).map(p => p.params.step), [10, 20, 30]);
  const nav = get("nav-indicator").spec;
  assert.equal(readEffectPageState("?ink=1", nav, "zh").state.params.ink, true);
});

test("all live presets round-trip through downloads, batches and both public handlers", async () => {
  assert.deepEqual(Object.keys(presetOverrides).sort(), livePromptModules.map(m => m.spec.slug).sort());
  const existingSource = crypto.randomUUID();
  let cases = 0;
  for (const module of livePromptModules) {
    const { spec, buildPrompt } = module;
    const presets = effectPresets(spec);
    assert.equal(presets.length, 3);
    assert.deepEqual(presets[1].params, defaultParams(spec));
    for (const { id, label, params } of presets) {
      assert.ok(label.zh.trim() && label.en.trim());
      assert.deepEqual(params, normalizeParams(spec, params));
      assert.equal(matchPreset(spec, params)?.id, id);
      const batch = exportAll(module, params).body;
      assert.ok(!batch.includes(existingSource));
      for (const stack of PROMPT_STACKS) for (const variant of VARIANTS) for (const lang of ["zh", "en"] as const) {
        const state = { params, stack, variant, promptLang: lang };
        const input = { ...state, existingSource };
        const data = publicEffectSpec(module, input, SITE_URL);
        assert.deepEqual(data.params, params);
        assert.deepEqual(readEffectPageState(new URL(data.presetUrl).search, spec, "zh").state, state);
        assert.equal(data.prompt, buildPrompt({ params, stack, variant, lang }));
        assert.ok(batch.includes(data.prompt));
        assert.equal(data.checklist.length, 7);
        for (const format of ["json", "md"] as const) {
          const url = publicEffectUrl(SITE_URL, module, input, format === "md" ? "prompt.md" : "spec.json");
          const body = exportFile(data, format).body;
          assert.ok(!(body + url).includes(existingSource));
          assert.equal(await effectResponse(new Request(url), spec.slug, format).text(), body);
        }
        cases++;
      }
    }
  }
  assert.equal(cases, livePromptModules.length * 3 * PROMPT_STACKS.length * VARIANTS.length * 2);
});

test("compact rules and checklists use selected feedback values", () => {
  for (const [slug, expected, stale] of [
    ["hold-to-delete", "5px", "3px ring"], ["toast-exit", "30px", "16px"],
    ["stagger-list", "420ms", "duration 320ms"], ["jelly-toggle", "450ms", "350ms"],
    ["modal-entrance", "320ms", "220ms"], ["animated-number", "840ms", "420ms by default"],
  ]) {
    const module = get(slug);
    const params = effectPresets(module.spec)[2].params;
    for (const lang of ["zh", "en"] as const) {
      const prompt = module.buildPrompt({ params, stack: "react", lang, variant: "compact" });
      assert.ok(prompt.includes(expected), slug + lang);
      assert.ok(!prompt.includes(stale), slug + lang);
    }
  }
});
