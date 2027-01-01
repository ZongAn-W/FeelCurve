import assert from "node:assert/strict";
import test from "node:test";
import { featuredModules } from "../content/effects/featured";
import { guides } from "../content/effects/guides";
import { livePromptModules } from "../content/effects/prompt-modules";
import { flagshipSlugs, upgradedSlugs } from "../content/effects/recommendations";
import { liveModules } from "../content/effects/registry";
import { searchTerms } from "../content/effects/search-terms";
import {
  effectGroups,
  filterEffectModules,
  getCatalogResults,
  getEffectGroup,
  readCatalogParams,
  resolveRecommendationOrder,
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
      "voxel-burst",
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
    ],
    text: [
      "staggered-text", "animated-number", "digit-roller", "text-scramble",
      "prismatic-headline", "fractured-type", "drag-stepper",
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
      "tear-off-ticket",
      "crosshair-reveal",
      "hanging-gallery",
      "noise-dissolve",
      "disc-carousel",
      "curtain-menu",
      "scissor-reveal",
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
    ],
    scroll: [
      "scroll-minimap",
      "scroll-refraction",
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
  assert.deepEqual(slugs(filterEffectModules(liveModules, "墨滴相连", "all")), ["nav-indicator"]);
  assert.deepEqual(slugs(filterEffectModules(liveModules, "Ink Drops", "all")), ["nav-indicator"]);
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

test("recommended browsing pins Magnetic Button, then the rest of S, then both upgrade groups", () => {
  const upgraded = [
    "tear-off-ticket", "pull-cord-switch", "aperture-control", "color-fan",
    "star-rating", "vinyl-player", "sunrise-clock", "bookmark-toggle",
    "paper-plane-send", "upload-progress", "hold-to-like", "notification-bell",
    "magnetic-knob", "waveform-seek", "slide-to-confirm", "light-pad",
    "image-magnifier", "composition-grid", "gallery-lightbox", "image-comparison",
    "hue-wheel", "rgb-mixer", "pixel-dissolve", "shared-element-transition",
    "time-adjuster", "date-range-picker", "event-timeline", "scene-presets",
    "period-bars", "radar-profile", "storage-quota", "radar-sweep",
    "password-visibility", "status-badges", "shortcut-recorder", "revision-diff",
    "gantt-schedule", "uptime-history", "page-jump", "transfer-list",
    "rating-distribution", "unit-converter", "permission-matrix", "empty-library", "mute-memory",
  ];
  const original = slugs(liveModules);
  const order = slugs(results(""));
  const priority = [...new Set([...flagshipSlugs, ...upgradedSlugs])];
  assert.equal(order[0], "magnetic-button");
  assert.deepEqual(order.slice(0, flagshipSlugs.length), flagshipSlugs);
  assert.deepEqual([...upgradedSlugs].sort(), upgraded.sort());
  assert.deepEqual(order.slice(0, priority.length), priority);
  assert.deepEqual(order.slice(priority.length), original.filter(slug => !priority.includes(slug)));
  assert.equal(order.length, new Set(order).size);
  assert.deepEqual(slugs(liveModules), original);
  assert.deepEqual(slugs(results("q=%20%20&sort=recommended")), order);
  assert.deepEqual(slugs(getCatalogResults(liveModules, readCatalogParams(new URLSearchParams()), "zh")), order);
});

test("a saved recommendation order leads, while new and missing effects fall back to the default", () => {
  const custom = ["nav-indicator", "missing-effect", "nav-indicator", "magnetic-button"];
  const order = resolveRecommendationOrder(liveModules, custom);
  const expectedRest = resolveRecommendationOrder(liveModules).filter(
    (slug) => slug !== "nav-indicator" && slug !== "magnetic-button",
  );
  assert.deepEqual(order, ["nav-indicator", "magnetic-button", ...expectedRest]);
  assert.equal(order.length, liveModules.length);
  assert.equal(new Set(order).size, order.length);
  assert.deepEqual(resolveRecommendationOrder(liveModules, []), resolveRecommendationOrder(liveModules));
});

test("saved recommendation order only changes browse recommendations without a search", () => {
  const saved = resolveRecommendationOrder(liveModules).slice().reverse();
  const useOrder = (search: string, order: readonly string[] = saved) =>
    slugs(getCatalogResults(liveModules, readCatalogParams(new URLSearchParams(search)), "en", {}, order));
  const buttonSlugs = new Set(slugs(results("category=buttons")));

  assert.deepEqual(useOrder(""), saved);
  assert.deepEqual(useOrder("category=buttons"), saved.filter((slug) => buttonSlugs.has(slug)));
  assert.deepEqual(useOrder("q=magnetic", saved), useOrder("q=magnetic", []));
  assert.ok(useOrder("q=magnetic").includes("magnetic-button"));
  assert.deepEqual(useOrder("q=%20%20"), saved);
  for (const sort of ["recent", "uses", "name"]) {
    assert.deepEqual(useOrder(`sort=${sort}`, saved), useOrder(`sort=${sort}`, []));
  }
  assert.deepEqual(slugs(results("")), resolveRecommendationOrder(liveModules));
});

test("catalog categories keep recommendation order and ignore legacy pagination", () => {
  const recommended = results("");
  for (const { id } of effectGroups) {
    const expected = filterEffectModules(recommended, "", id);
    assert.deepEqual(results(`category=${id}`), expected);
    assert.deepEqual(results(`category=${id}&batches=1`), expected);
  }
  assert.deepEqual(slugs(results("category=scroll&q=parallax")), ["scroll-parallax"]);
  assert.equal(results("category=text&q=parallax").length, 0);
  assert.deepEqual(results("category=missing&sort=unknown&batches=NaN"), recommended);
  assert.deepEqual(slugs(results("q=magnetic&category=buttons")), ["magnetic-button", "magnetic-knob"]);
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
    for (const scenario of guides[spec.slug].scenarios) {
      for (const text of [scenario.zh, scenario.en]) {
        assert.ok(filterEffectModules([{ spec }], text, "all").length, `${spec.slug}: ${text}`);
      }
    }
  }
});

test("motion-intent phrases reach relevant effects without naming a scenario", () => {
  const cases: Record<string, string[]> = {
    "magnetic-button": ["磁吸回弹", "指针吸附", "spring return"],
    "spotlight-card": ["光晕跟随", "边缘发光"],
    "staggered-text": ["错峰浮现", "逐字浮现", "staggered reveal"],
    "liquid-glass-button": ["毛玻璃折射", "glass highlight"],
    "jelly-toggle": ["果冻拖拽", "橡胶拉伸", "rubber stretch"],
    "tilt-card": ["透视倾斜", "3d tilt"],
    "scroll-parallax": ["分层视差", "scroll parallax"],
    "scroll-card-stack": ["卡片堆叠", "scroll stacking"],
    "scroll-gallery-drift": ["滚动驱动", "gallery drift"],
    "split-flap-board": ["翻牌", "split flap"],
    "flip-card-reveal": ["翻面揭示", "card flip"],
    "text-scramble": ["故障乱码", "glitch decode"],
    "particle-text": ["粒子聚散", "particle assemble"],
    "swipe-stack": ["惯性甩动", "card swipe"],
    "spring-carousel": ["惯性轮播", "spring carousel"],
    "gooey-menu": ["液态融合", "gooey morph"],
    "accordion": ["高度过渡", "height transition"],
    "ripple-distortion": ["水波扭曲", "water ripple"],
    "theme-reveal": ["主题扩散", "circular reveal"],
    "mesh-gradient": ["流体渐变", "fluid gradient"],
    "particle-network": ["粒子连线", "connecting particles"],
    "confetti-burst": ["粒子迸发", "particle burst"],
    "cursor-trail": ["光斑拖尾", "cursor trail"],
    "elastic-slider": ["橡皮筋回弹", "elastic drag"],
    "pull-to-refresh": ["下拉回弹", "elastic pull"],
    "magnetic-knob": ["刻度吸附", "rotary snap"],
  };
  for (const [slug, queries] of Object.entries(cases)) {
    const spec = livePromptModules.find((module) => module.spec.slug === slug)!.spec;
    for (const query of queries) {
      assert.ok(searchTerms[slug].includes(query), `${slug} is missing intent phrase: ${query}`);
      assert.ok(filterEffectModules([{ spec }], query, "all").length, `${slug}: ${query}`);
    }
  }
});

test("metadata matches rank ahead of scenario-only matches", () => {
  const magnetic = liveModules.find(({ spec }) => spec.slug === "magnetic-button")!;
  const empty = { zh: "", en: "" };
  const scenarioOnly = {
    ...magnetic,
    spec: {
      ...magnetic.spec,
      name: { zh: "场景候选", en: "Scenario candidate" },
      tagline: empty, description: empty, tags: [],
    },
  };
  const metadataOnly = {
    ...magnetic,
    spec: {
      ...magnetic.spec,
      slug: "like-burst",
      name: { zh: "婚礼摄影工作室", en: "Wedding photography studio" },
      tagline: empty, description: empty, tags: [],
    },
  };
  assert.deepEqual(
    slugs(filterEffectModules([scenarioOnly, metadataOnly], "婚礼摄影工作室", "all")),
    ["like-burst", "magnetic-button"],
  );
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
