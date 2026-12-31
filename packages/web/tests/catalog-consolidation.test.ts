import assert from "node:assert/strict";
import test from "node:test";
import { getEffectModule } from "../content/effects/registry";
import { livePromptModules } from "../content/effects/prompt-modules";
import { readEffectPageState, writeEffectSearch } from "../lib/effect-url";
import { effectPresets } from "../content/effects/presets";

test("retired entries are absent from demo and prompt catalogs", () => {
  for (const slug of ["balloon-combo", "card-fan", "image-trail", "text-wave", "extend-create", "hourglass-flip", "liquid-text-morph", "wave-fill-button", "paper-shredder", "capsule-dispenser", "jelly-block"]) {
    assert.equal(getEffectModule(slug), undefined, slug);
    assert.ok(!livePromptModules.some(m => m.spec.slug === slug), slug);
  }
});

test("merged modes retain old settings and round-trip through new links", () => {
  for (const [slug, query, mode, key, value] of [
    ["color-fan", "?cards=1&angle=14&duration=600", "cards", "spread", 56],
    ["cursor-trail", "?images=1&spacing=20&duration=640", "images", "life", 640],
    ["staggered-text", "?wave=1&height=14&period=2400", "wave", "period", 2400],
  ] as const) {
    const { spec, buildPrompt } = getEffectModule(slug)!;
    const { state } = readEffectPageState(query, spec, "zh");
    assert.equal(state.params[key], value);
    assert.equal(state.params[mode], true);
    assert.ok(effectPresets(spec).some(p => p.params[mode] === true));
    assert.deepEqual(readEffectPageState(writeEffectSearch("", spec, state), spec, "zh").state, state);
    for (const lang of ["en", "zh"] as const) {
      const prompt = buildPrompt({ params: state.params, stack: "react", lang, variant: "full" });
      assert.ok(prompt.includes(mode) && prompt.includes(String(value)), slug);
    }
  }
});
