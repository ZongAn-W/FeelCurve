import assert from "node:assert/strict";
import test from "node:test";
import { featuredModules } from "../content/effects/featured";
import { livePromptModules } from "../content/effects/prompt-modules";
import { liveModules } from "../content/effects/registry";
import { searchTerms } from "../content/effects/search-terms";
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
      "hue-wheel",
      "rgb-mixer",
      "mood-slider",
      "pull-cord-switch",
      "copy-confirmation",
      "upload-progress",
      "gooey-menu",
      "moving-border-button",
      "slide-to-confirm",
      "segmented-slider",
      "draw-checkbox",
      "icon-morph",
      "notification-bell",
      "paper-plane-send",
      "click-ripple",
      "bookmark-toggle",
      "password-visibility",
      "split-save",
      "light-pad",
      "waveform-seek",
      "permission-matrix",
      "scene-presets",
      "edge-dock",
      "view-flip",
      "aperture-control",
      "sunrise-clock",
      "mute-memory",
      "decibel-meter",
      "voxel-burst",
    ],
    text: [
      "staggered-text", "animated-number", "digit-roller", "text-scramble", "drag-stepper",
      "cart-updates",
      "verification-code-input",
      "character-counter",
      "expanding-search",
      "input-error-shake",
      "animated-tag-input",
      "particle-text",
      "variable-font-hover",
      "gradient-text-sweep",
      "typewriter-dialog",
      "split-flap-board",
      "clip-reveal-headline",
      "cursor-invert-text",
      "moving-underline-links",
      "rotating-word-slot",
      "text-sticker-highlight",
      "infinite-marquee",
      "text-on-path",
      "falling-letters",
      "text-repulsion",
      "number-stepper",
      "time-adjuster",
      "shortcut-recorder",
      "command-palette",
      "revision-diff",
      "page-jump",
      "unit-converter",
      "highlight-search",
      "type-pressure",
      "prismatic-headline",
      "fractured-type",
    ],
    feedback: [
      "skeleton-shimmer", "stagger-list", "toast-exit", "like-burst",
      "spring-checkbox",
      "ring-timer",
      "trend-inspector",
      "expandable-status-pill",
      "reorder-list",
      "kanban-drag-drop",
      "star-rating",
      "skeleton-to-content",
      "undo-delete",
      "bulk-action-bar",
      "file-dropzone",
      "status-badges",
      "sortable-table",
      "period-bars",
      "gantt-schedule",
      "comment-feed",
      "radar-profile",
      "event-timeline",
      "uptime-history",
      "rating-distribution",
      "reply-thread",
      "storage-quota",
      "hold-to-like",
      "radar-sweep",
    ],
    layout: [
      "spotlight-card",
      "nav-indicator",
      "modal-entrance",
      "theme-reveal",
      "tilt-card",
      "dock-magnification",
      "swipe-stack",
      "color-fan",
      "image-magnifier",
      "month-picker",
      "holographic-card",
      "image-comparison",
      "radial-menu",
      "expandable-card",
      "directional-reveal",
      "spring-bottom-sheet",
      "accordion",
      "spring-carousel",
      "fly-to-cart",
      "mesh-gradient",
      "aurora-background",
      "particle-network",
      "spotlight-grid",
      "ripple-distortion",
      "adaptive-dropdown",
      "elastic-tabs",
      "radial-progress",
      "corner-peel",
      "swipe-to-delete",
      "cursor-trail",
      "flip-card-reveal",
      "confetti-burst",
      "progress-steps",
      "spring-tooltip",
      "masonry-filter",
      "animated-plan-cards",
      "progressive-image-blur",
      "expanding-panels",
      "floating-label-input",
      "pixel-dissolve",
      "ring-gallery",
      "hanging-badge",
      "spring-rope",
      "bubble-collisions",
      "expandable-bento-grid",
      "page-wipe",
      "exploded-card",
      "floating-drag-card",
      "card-shuffle",
      "shared-element-transition",
      "starfield-warp",
      "floating-bokeh",
      "animated-contours",
      "particle-vortex",
      "collapsible-sidebar",
      "raised-tab-bar",
      "floating-toolbar",
      "image-blinds",
      "vinyl-player",
      "hover-zoom",
      "page-slide",
      "folding-breadcrumb",
      "date-range-picker",
      "folder-tree",
      "split-resizer",
      "multi-select-menu",
      "transfer-list",
      "gallery-lightbox",
      "avatar-group",
      "multi-step-form",
      "empty-library",
      "composition-grid",
      "gaze-tracking",
      "tear-off-ticket",
      "crosshair-reveal",
      "hanging-gallery",
      "noise-dissolve",
      "disc-carousel",
      "curtain-menu",
      "scissor-reveal",
    ],
    scroll: [
      "scroll-text-reveal",
      "scroll-card-stack",
      "scroll-parallax",
      "scroll-image-zoom",
      "auto-hide-nav",
      "pull-to-refresh",
      "scroll-progress-line",
      "scroll-velocity-skew",
      "scroll-gallery-drift",
      "scroll-curtain-reveal",
      "scroll-number-steps",
      "scroll-squiggle-progress",
      "horizontal-scroll-gallery",
      "scroll-path-drawing",
      "scroll-story",
      "scroll-focus",
      "collapsing-header",
      "reading-progress-ring",
      "scroll-minimap",
      "scroll-refraction",
    ],
  };

  assert.equal(liveModules.length, 201);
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
  for (const module of liveModules) {
    const { slug } = module.spec;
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

test("catalog links return all matches and ignore legacy pagination", () => {
  assert.deepEqual(results(""), liveModules);
  for (const { id } of effectGroups) {
    const expected = filterEffectModules(liveModules, "", id);
    assert.deepEqual(results(`category=${id}`), expected);
    assert.deepEqual(results(`category=${id}&batches=1`), expected);
  }
  assert.deepEqual(slugs(results("category=scroll&q=parallax")), ["scroll-parallax"]);
  assert.equal(results("category=text&q=parallax").length, 0);
  assert.deepEqual(results("category=missing&sort=unknown&batches=NaN"), liveModules);
});

test("sort applies to all matches without reordering the registry", () => {
  const original = [...liveModules];
  assert.deepEqual(results("sort=recent"), [...original].reverse());
  const sorted = results("category=scroll&sort=name").map(({ spec }) => spec.name.en);
  assert.deepEqual(
    sorted,
    [...sorted].sort((a, b) => a.localeCompare(b, "en")),
  );
  assert.deepEqual(liveModules, original);
});

test("scenario aliases give the same full recommended results in both search surfaces", () => {
  const cases = {
    "drag-stepper": ["购物车", "购物车数量", "cart quantity", "  CART   数量  ", "购物车quantity"],
    "hold-to-delete": ["长按删除", "长按 删除", "防误删", "delete confirmation"],
    "submit-button": ["表单提交", "submit form", "save button"],
    "scroll-card-stack": ["滚动 卡片", "卡片叠加", "stacking cards"],
    "skeleton-shimmer": ["加载中", "skeleton loading"],
    "nav-indicator": ["墨滴相连", "Ink Drops"],
    "magnetic-button": ["磁力按钮", "鼠标跟随", "CTA", "cursor attraction"],
  };
  for (const [slug, queries] of Object.entries(cases)) {
    for (const query of queries) {
      const library = getCatalogResults(liveModules, {
        query, sort: "recommended", group: "all",
      }, "zh");
      const palette = filterEffectModules(livePromptModules, query, "all");
      assert.ok(slugs(library).includes(slug), query);
      assert.deepEqual(palette.map(m => m.spec.slug), slugs(library), query);
    }
  }
});

test("every published effect has searchable Chinese and English scenarios", () => {
  for (const { spec } of livePromptModules) {
    const terms = searchTerms[spec.slug];
    assert.ok(terms.some(term => /\p{Script=Han}/u.test(term)), spec.slug);
    assert.ok(terms.some(term => /[a-z]/i.test(term)), spec.slug);
    for (const term of terms) {
      assert.ok(filterEffectModules([{ spec }], term, "all").length, term);
    }
  }
});

test("Effect Atlas search returns all four collections", () => {
  assert.deepEqual(slugs(results("q=Effect+Atlas")), [
    "tear-off-ticket", "crosshair-reveal", "scroll-minimap",
    "prismatic-headline", "hanging-gallery", "noise-dissolve",
    "disc-carousel", "voxel-burst", "fractured-type",
    "curtain-menu", "scissor-reveal", "scroll-refraction",
  ]);
});

test("the fourth Xiaxia collection is searchable in both languages", () => {
  const batch = slugs(filterEffectModules(liveModules, "夏夏第四批", "all"));
  assert.equal(batch.length, 45);
  assert.deepEqual(slugs(filterEffectModules(liveModules, "Xiaxia 4", "all")), batch);
});
