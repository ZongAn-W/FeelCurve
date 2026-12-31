import assert from "node:assert/strict";
import test from "node:test";
import { liveSlugs, stacks, variants } from "../../api/src/copies/catalog";
import { livePromptModules } from "../content/effects/prompt-modules";
import { liveModules } from "../content/effects/registry";
import { PROMPT_STACKS, VARIANTS } from "../content/effects/types";
import { getCatalogResults, readCatalogParams } from "../lib/effect-catalog";
import { formatUses } from "../lib/i18n";

test("API accepts exactly the published effects and prompt types", () => {
  assert.deepEqual(liveSlugs, new Set(livePromptModules.map(({ spec }) => spec.slug)));
  assert.deepEqual(stacks, PROMPT_STACKS);
  assert.deepEqual(variants, VARIANTS);
});

test("exact accessible labels accompany compact localized totals", () => {
  assert.equal(formatUses(1, "en").label, "1 use");
  assert.equal(formatUses(1286, "en").label, "1,286 uses");
  assert.equal(formatUses(1286, "zh").label, "已使用 1,286 次");
  assert.deepEqual(formatUses(12000, "zh"), { number: "1.2万", label: "已使用 1.2万次", full: "已使用 12,000 次" });
  assert.equal(formatUses(12000, "en").label, "12K uses");
});

test("usage rank is stable across the full catalog, filters, and unavailable totals", () => {
  const counts = { "range-slider": 8, "elastic-slider": 8, "nav-indicator": 10, "drag-stepper": 20 };
  function results(query: string) {
    const filters = readCatalogParams(new URLSearchParams("sort=copies&" + query));
    assert.equal(filters.sort, "uses");
    return getCatalogResults(liveModules, filters, "en", counts).map(({ spec }) => spec.slug);
  }
  assert.deepEqual(results("").slice(0, 5), ["drag-stepper", "nav-indicator", "elastic-slider", "range-slider", "magnetic-button"]);
  assert.equal(results("").length, liveModules.length);
  assert.deepEqual(results("batches=2"), results(""));
  assert.deepEqual(results("q=slider&category=buttons"), [
    "elastic-slider",
    "range-slider",
    "hue-wheel",
    "rgb-mixer",
    "mood-slider",
    "slide-to-confirm",
    "segmented-slider",
    "aperture-control",
    "decibel-meter",
  ]);
  const filters = readCatalogParams(new URLSearchParams("sort=uses"));
  assert.deepEqual(getCatalogResults(liveModules, filters, "zh"), liveModules);
});
