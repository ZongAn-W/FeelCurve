import assert from "node:assert/strict";
import test from "node:test";
import {
  getEffectModule,
  liveModules,
} from "../content/effects/registry";
import { getSavedResults } from "../lib/favorites";

function pick(...slugs: string[]) {
  return slugs.map((slug) => {
    const module = getEffectModule(slug);
    assert.ok(module, slug);
    return module;
  });
}

const slugs = (modules: ReturnType<typeof pick>) =>
  modules.map(({ spec }) => spec.slug);

test("saved results keep the account list order until another sort is chosen", () => {
  const saved = pick("spotlight-card", "magnetic-button", "like-burst", "mood-slider");
  const original = slugs(saved);
  assert.deepEqual(
    slugs(getSavedResults(saved, { query: "", group: "all", sort: "recent" }, "en")),
    original,
  );
  assert.deepEqual(slugs(saved), original);
});

test("saved results combine search and category filters", () => {
  const saved = pick("spotlight-card", "magnetic-button", "magnetic-knob", "like-burst");
  assert.deepEqual(
    slugs(getSavedResults(saved, { query: "magnetic", group: "all", sort: "recent" }, "en")),
    ["magnetic-button", "magnetic-knob"],
  );
  assert.deepEqual(
    slugs(getSavedResults(saved, { query: "magnetic", group: "text", sort: "recent" }, "en")),
    [],
  );
  assert.deepEqual(
    slugs(getSavedResults(saved, { query: "磁吸", group: "buttons", sort: "recent" }, "zh")),
    ["magnetic-button", "magnetic-knob"],
  );
});

test("saved results sort by localized name or catalog category", () => {
  const saved = pick("nav-indicator", "like-burst", "magnetic-button", "spotlight-card");
  const byName = getSavedResults(saved, { query: "", group: "all", sort: "name" }, "en");
  const names = byName.map(({ spec }) => spec.name.en);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, "en")));

  const byCategory = getSavedResults(
    saved,
    { query: "", group: "all", sort: "category" },
    "en",
  );
  assert.deepEqual(slugs(byCategory), [
    "magnetic-button",
    "like-burst",
    "nav-indicator",
    "spotlight-card",
  ]);
});

test("saved slug lookup skips effects that are no longer published", () => {
  const resolved = ["magnetic-button", "removed-effect"].flatMap((slug) => {
    const module = getEffectModule(slug);
    return module ? [module] : [];
  });
  assert.deepEqual(slugs(resolved), ["magnetic-button"]);
  assert.ok(liveModules.includes(resolved[0]));
});
