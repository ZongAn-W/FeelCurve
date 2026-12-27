import assert from "node:assert/strict";
import test from "node:test";
import { featuredModules } from "../content/effects/featured";
import { livePromptModules } from "../content/effects/prompt-modules";
import { liveModules } from "../content/effects/registry";
import {
  effectGroups,
  filterEffectModules,
  getCatalogResults,
  getEffectGroup,
  readCatalogParams,
  type EffectGroup,
} from "../lib/effect-catalog";

const slugs = (modules: typeof liveModules) => modules.map(({ spec }) => spec.slug);

test("the catalog groups every live effect once under a useful browsing category", () => {
  const expected: Record<Exclude<EffectGroup, "all">, string[]> = {
    buttons: [
      "magnetic-button",
      "liquid-glass-button",
      "submit-button",
      "jelly-toggle",
      "hold-to-delete",
      "elastic-slider",
      "magnetic-knob",
      "range-slider",
    ],
    text: ["staggered-text", "animated-number", "digit-roller", "text-scramble", "drag-stepper"],
    feedback: ["skeleton-shimmer", "stagger-list", "toast-exit", "like-burst"],
    layout: [
      "spotlight-card",
      "nav-indicator",
      "modal-entrance",
      "theme-reveal",
      "tilt-card",
      "dock-magnification",
      "swipe-stack",
    ],
    scroll: [
      "scroll-text-reveal",
      "scroll-card-stack",
      "scroll-parallax",
      "scroll-image-zoom",
      "auto-hide-nav",
      "pull-to-refresh",
    ],
  };

  assert.equal(liveModules.length, 30);
  assert.deepEqual(
    effectGroups.map(({ id }) => id),
    ["all", "buttons", "text", "feedback", "layout", "scroll"],
  );
  for (const { label } of effectGroups) {
    assert.ok(label.zh && label.en);
  }
  for (const [group, expectedSlugs] of Object.entries(expected)) {
    assert.deepEqual(
      slugs(filterEffectModules(liveModules, "", group as EffectGroup)),
      expectedSlugs,
    );
  }
  const grouped = Object.keys(expected).flatMap((group) =>
    filterEffectModules(liveModules, "", group as EffectGroup),
  );
  assert.equal(new Set(grouped).size, liveModules.length);
  assert.equal(grouped.length, liveModules.length);
  assert.equal(
    getEffectGroup(liveModules.find(({ spec }) => spec.slug === "spotlight-card")!.spec),
    "layout",
  );
});

test("search finds Chinese and English names, slugs, and implementation tags", () => {
  for (const slug of [
    "elastic-slider",
    "pull-to-refresh",
    "magnetic-knob",
    "range-slider",
    "nav-indicator",
  ]) {
    const module = liveModules.find(({ spec }) => spec.slug === slug)!;
    for (const query of [slug, module.spec.name.zh, module.spec.name.en]) {
      assert.ok(filterEffectModules(liveModules, query, "all").includes(module), query);
    }
  }
  for (const query of ["墨滴相连", "Ink Drops"]) {
    assert.deepEqual(slugs(filterEffectModules(liveModules, query, "all")), ["nav-indicator"]);
  }
  for (const query of ["磁吸按钮", "Magnetic Button", "magnetic-button"]) {
    assert.deepEqual(slugs(filterEffectModules(liveModules, query, "all")), ["magnetic-button"]);
  }
  assert.deepEqual(slugs(filterEffectModules(liveModules, "raf", "all")), ["animated-number"]);
  assert.deepEqual(slugs(filterEffectModules(liveModules, "滚轴", "all")), ["digit-roller"]);
});

test("search also includes both languages of the tagline and description", () => {
  const magnetic = liveModules.find(({ spec }) => spec.slug === "magnetic-button")!;
  for (const text of [
    magnetic.spec.tagline.zh,
    magnetic.spec.tagline.en,
    magnetic.spec.description.zh,
    magnetic.spec.description.en,
  ]) {
    assert.ok(filterEffectModules(liveModules, text, "all").includes(magnetic));
  }
});

test("search normalizes case and whitespace and requires every search term", () => {
  assert.deepEqual(slugs(filterEffectModules(liveModules, "  MAGNETIC\t\n BUTTON  ", "all")), [
    "magnetic-button",
  ]);
  assert.deepEqual(slugs(filterEffectModules(liveModules, "磁吸 spring", "all")), [
    "magnetic-button",
  ]);
  assert.deepEqual(filterEffectModules(liveModules, "magnetic no-such-effect", "all"), []);
});

test("category and search combine without changing registry order", () => {
  assert.deepEqual(slugs(filterEffectModules(liveModules, "magnetic", "buttons")), [
    "magnetic-button",
    "magnetic-knob",
  ]);
  assert.deepEqual(filterEffectModules(liveModules, "magnetic", "text"), []);
  assert.deepEqual(slugs(filterEffectModules(liveModules, "磁吸", "all")), [
    "magnetic-button",
    "magnetic-knob",
  ]);
  assert.deepEqual(filterEffectModules(liveModules, "\t \n", "all"), liveModules);
  assert.deepEqual(filterEffectModules(liveModules, "does-not-exist-731", "all"), []);
  assert.deepEqual(filterEffectModules([], "", "all"), []);
});

test("filtering preserves the source collection and effect objects", () => {
  const modules = Object.freeze([...liveModules]);
  const originalSlugs = slugs(liveModules);
  const originalTags = liveModules.map(({ spec }) => [...spec.tags]);
  const result = filterEffectModules(modules, "spring", "all");

  assert.notEqual(result, modules);
  assert.deepEqual(slugs(liveModules), originalSlugs);
  assert.deepEqual(
    liveModules.map(({ spec }) => spec.tags),
    originalTags,
  );
  for (const module of result) assert.ok(modules.includes(module));
  assert.deepEqual(
    result.map((module) => modules.indexOf(module)),
    result.map((module) => modules.indexOf(module)).sort((a, b) => a - b),
  );
});

test("featured demos and global search only reference published effects", () => {
  assert.equal(featuredModules.length, 8);
  assert.equal(new Set(slugs(featuredModules)).size, 8);
  for (const module of featuredModules) assert.ok(liveModules.includes(module));
  assert.deepEqual(
    livePromptModules.map(({ spec }) => spec.slug),
    slugs(liveModules),
  );
});

function results(search: string) {
  return getCatalogResults(liveModules, readCatalogParams(new URLSearchParams(search)), "en");
}

test("catalog links restore batches and search the whole collection before slicing", () => {
  assert.deepEqual(results("").visible, liveModules.slice(0, 12));
  assert.deepEqual(results("batches=2").visible, liveModules.slice(0, 24));
  assert.deepEqual(results("batches=3").visible, liveModules);
  assert.equal(results("").total, liveModules.length);
  assert.deepEqual(slugs(results("category=scroll&q=parallax").visible), ["scroll-parallax"]);
  assert.equal(results("category=text&q=parallax").total, 0);
  for (const invalid of ["-1", "0", "1.5", "Infinity", "NaN"]) {
    assert.deepEqual(results(`category=missing&sort=unknown&batches=${invalid}`), results(""));
  }
});

test("sort applies to all matches without reordering the registry", () => {
  const original = [...liveModules];
  assert.deepEqual(results("sort=recent").visible, [...original].reverse().slice(0, 12));
  const sorted = results("category=scroll&sort=name").visible.map(({ spec }) => spec.name.en);
  assert.deepEqual(
    sorted,
    [...sorted].sort((a, b) => a.localeCompare(b, "en")),
  );
  assert.deepEqual(liveModules, original);
});
