import assert from "node:assert/strict";
import test from "node:test";
import { effectModules } from "../content/effects/registry";
import { getEffectModule } from "../content/effects/registry";
import {
  cardPresetHref,
  cardPresetQuery,
  cardPreviewParams,
  defaultParams,
  hasCardPreset,
} from "../content/effects/types";
import { readEffectPageState } from "../lib/effect-url";

test("home card links replay the exact preview preset in the detail page", () => {
  const upgraded = effectModules.filter(({ spec }) => hasCardPreset(spec));
  assert.equal(upgraded.length, 15);
  for (const { spec } of upgraded) {
    const preview = cardPreviewParams(spec);
    const query = cardPresetQuery(spec);
    const defaults = defaultParams(spec);
    assert.ok(
      Object.keys(preview).every(
        (key) => query.includes(`${key}=`) || preview[key] === defaults[key],
      ),
      `${spec.slug} keeps only non-default parameters in its link`,
    );
    const { state } = readEffectPageState(query, spec, "zh");
    assert.deepEqual(state.params, preview, `${spec.slug} round trips`);
    assert.equal(
      cardPresetHref(`/effects/${spec.slug}`, spec),
      query ? `/effects/${spec.slug}?${query}` : `/effects/${spec.slug}`,
    );
  }
});

test("the five new effects keep plain detail links", () => {
  for (const slug of [
    "tilt-card",
    "dock-magnification",
    "text-scramble",
    "like-burst",
    "swipe-stack",
  ]) {
    const module = getEffectModule(slug);
    assert.ok(module);
    assert.equal(hasCardPreset(module.spec), false);
    assert.equal(cardPresetQuery(module.spec), "");
    assert.equal(
      cardPresetHref(`/effects/${slug}`, module.spec),
      `/effects/${slug}`,
    );
  }
});

test("card presets omit defaults and encode booleans as 0 or 1", () => {
  let checked = 0;
  for (const { spec } of effectModules.filter(({ spec }) => hasCardPreset(spec))) {
    const preset = cardPreviewParams(spec);
    const defaults = defaultParams(spec);
    const query = new URLSearchParams(cardPresetQuery(spec));
    for (const item of spec.params) {
      if (preset[item.key] === defaults[item.key]) {
        assert.equal(query.has(item.key), false);
        continue;
      }
      checked += 1;
      if (item.kind === "boolean") {
        assert.equal(query.get(item.key), preset[item.key] ? "1" : "0");
      } else {
        assert.equal(query.get(item.key), String(preset[item.key]));
      }
    }
  }
  assert.ok(checked > 0);
});

test("magnetic card keeps the workbench feel parameters and only scales its preview", () => {
  const module = getEffectModule("magnetic-button");
  assert.ok(module);
  const preview = cardPreviewParams(module.spec);
  assert.equal(preview.radius, 140);
  assert.equal(preview.pull, 16);
  assert.equal(preview.scale, 1.03);
  assert.equal(cardPresetQuery(module.spec), "");
  assert.equal(module.spec.previewScale, 0.9);
});
