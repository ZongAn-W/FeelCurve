import assert from "node:assert/strict";
import test from "node:test";
import { snapAxis } from "../components/effects/CrosshairReveal";
import { finishCut } from "../components/effects/ScissorReveal";
import { edgeShift } from "../components/effects/ScrollRefraction";
import { discStep } from "../components/effects/DiscCarousel";
import { fractureHeight } from "../components/effects/FracturedType";
import { charged } from "../components/effects/VoxelBurst";
import { galleryStep } from "../components/effects/HangingGallery";
import { dissolveThreshold } from "../components/effects/NoiseDissolve";
import { ticketReady } from "../components/effects/TearOffTicket";
import { dockLayout } from "../components/effects/DockMagnification";
import { elasticPosition } from "../components/effects/ElasticSlider";
import { pullState } from "../components/effects/PullToRefresh";
import { dialLevel, turnAngle } from "../components/effects/MagneticKnob";
import { fitRange, moveRangeThumb } from "../components/effects/RangeSlider";
import { stepperValue } from "../components/effects/DragStepper";
import { burstPoint } from "../components/effects/LikeBurst";
import { swipeDirection } from "../components/effects/SwipeStack";
import { scrambleFrame, splitGraphemes } from "../components/effects/TextScramble";
import { tiltAxis } from "../components/effects/TiltCard";
import { DOCK, DOCK_GAP } from "../content/effects/dock-magnification/constants";
import { promptModules } from "../content/effects/prompt-modules";
import { PROMPT_STACKS, VARIANTS, type Params } from "../content/effects/types";
import { readEffectPageState, writeEffectSearch } from "../lib/effect-url";
import { recentVelocity } from "../components/effects/interaction-math";

test("drag velocity uses only recent movement and drops to zero after a held pause", () => {
  const moving = [
    { value: 0, time: 0 },
    { value: 30, time: 40 },
    { value: 65, time: 80 },
  ];
  assert.equal(recentVelocity(moving, 90, 3), 65 / 80);
  assert.equal(
    recentVelocity([...moving, { value: 65, time: 300 }], 90, 3),
    0,
  );
  assert.ok(
    Math.abs(
      recentVelocity([...moving, { value: 65, time: 100 }], 90, 3) -
        (65 - 30) / 60,
    ) < 1e-9,
  );
  assert.equal(recentVelocity([{ value: 0, time: 0 }], 90, 3), 0);
});

test("tilt maps each half-axis symmetrically and clamps outside the fixed hit area", () => {
  assert.deepEqual(
    [-40, 0, 25, 50, 75, 100, 160].map((x) => tiltAxis(x, 100)),
    [-1, -1, -0.5, 0, 0.5, 1, 1],
  );
  assert.equal(tiltAxis(0, 0), 0);
});

test("dock magnification peaks at the cursor and fits the smallest stage without overlap", () => {
  const dock = { ...DOCK, radius: 2 * (DOCK.size + DOCK_GAP) };
  const center = dockLayout(5, 0, 600, dock);
  assert.equal(center[2].scale, dock.magnification);
  assert.equal(center[1].scale, center[3].scale);
  assert.equal(center[0].scale, 1);
  assert.ok(dockLayout(5, null, 600, dock).every((item) => item.scale === 1));
  for (const cursor of [-144, -60, 0, 51, 144]) {
    const items = dockLayout(5, cursor, 212, { size: 64, magnification: 3, radius: 60 });
    let right = -106;
    for (const { x, scale } of items) {
      assert.ok(x - 32 * scale >= right - 1e-6);
      right = x + 32 * scale;
    }
    assert.ok(Math.abs(right - 106) < 1e-6);
  }
});

test("scramble preserves graphemes, whitespace, and the resolved prefix", () => {
  const accent = "e\u0301";
  const joined = "\u{1F469}\u200D\u{1F4BB}";
  const units = splitGraphemes(`山${accent} ${joined}\n岸`);
  assert.deepEqual(units, ["山", accent, " ", joined, "\n", "岸"]);
  assert.deepEqual(scrambleFrame(units, 0, 0), units);
  assert.deepEqual(scrambleFrame(units, 1, 100), units);
  assert.deepEqual(
    scrambleFrame(units, 0.5, 100, () => 0),
    ["山", accent, " ", "A", "\n", "A"],
  );
});

test("like particles alternate radii on evenly spaced rays", () => {
  for (let i = 0; i < 16; i++) {
    const { x, y } = burstPoint(i, 16, 100);
    const r = i % 2 ? 76 : 100;
    assert.ok(Math.abs(Math.hypot(x, y) - r) < 1e-6);
    assert.ok(Math.abs(x / r - Math.sin((i * Math.PI) / 8)) < 1e-6);
    assert.ok(Math.abs(y / r + Math.cos((i * Math.PI) / 8)) < 1e-6);
  }
});

test("swipe distinguishes distance, flick, pause, reversal, jitter, and identical timestamps", () => {
  const release = (dx: number, time: number, start = 0) =>
    swipeDirection(
      dx,
      [
        { x: start, time: 0 },
        { x: dx, time },
      ],
      90,
      650,
    );
  assert.equal(release(-90, 500), -1);
  assert.equal(release(89, 500), 0);
  assert.equal(release(26, 40), 1);
  assert.equal(release(-26, 40), -1);
  assert.equal(release(26, 41), 0);
  assert.equal(release(64, 95), 0);
  assert.equal(release(26, 20, 60), 0);
  assert.equal(release(4, 1), 0);
  assert.equal(release(25, 0), 0);
});

test("drag stepper uses the final distance, commits one step, and clamps at both limits", () => {
  assert.deepEqual(
    [-200, -32, -31, 0, 31, 32, 200].map((dx) => stepperValue(5, dx, 32, 1)),
    [4, 4, 5, 5, 5, 6, 6],
  );
  assert.equal(stepperValue(5, 30, 24, 2), 7);
  assert.equal(stepperValue(5, 30, 40, 2), 5);
  assert.equal(stepperValue(98, 64, 64, 2), 99);
  assert.equal(stepperValue(1, -64, 64, 2), 0);
});

test("elastic pull is symmetric and independent of the clamped value", () => {
  assert.deepEqual(elasticPosition(50, 100, 24), { percent: 50, offset: 0 });
  assert.deepEqual(elasticPosition(-40, 100, 24), { percent: 0, offset: -12 });
  assert.deepEqual(elasticPosition(140, 100, 24), { percent: 100, offset: 12 });
  assert.equal(elasticPosition(100, 100, 24).offset, 0);
  assert.ok(elasticPosition(101, 100, 24).offset > 0);
  assert.ok(elasticPosition(10000, 100, 24).offset < 24);
});

test("refresh depends on final travel even after crossing the threshold", () => {
  assert.deepEqual(
    [0, 63, 64, 65, 63, -1].map((d) => pullState(d, 64).status),
    ["idle", "pull", "ready", "ready", "pull", "idle"],
  );
  assert.equal(pullState(200, 112).offset, 62);
});

test("dial wraps deltas at the seam and clamps the selected end", () => {
  assert.equal(turnAngle(0, 0, 45, 270), 45);
  assert.equal(turnAngle(120, 179, -179, 270), 122);
  assert.equal(turnAngle(-120, -179, 179, 270), -122);
  assert.equal(turnAngle(135, 179, -179, 270), 135);
  assert.equal(turnAngle(-135, -179, 179, 270), -135);
});

test("dial levels remain bounded and evenly spaced at every sweep", () => {
  for (let arc = 180; arc <= 300; arc += 10) {
    for (let i = 0; i <= 12; i++) {
      assert.equal(dialLevel((i / 12 - 0.5) * arc, arc), i);
    }
    assert.equal(dialLevel(-180, arc), 0);
    assert.equal(dialLevel(180, arc), 12);
  }
});

test("moving one price thumb preserves the other and enforces the rounded gap", () => {
  for (const step of [10, 20, 30, 40, 50]) {
    for (const minGap of [120, 180, 240, 300, 360]) {
      const gap = Math.ceil(minGap / step) * step;
      const range = fitRange([300, 900], step, minGap);
      for (const amount of [-100, 0, 134, 610, 900, 1240]) {
        const low = moveRangeThumb(range, 0, amount, step, gap);
        const high = moveRangeThumb(range, 1, amount, step, gap);
        assert.equal(low[1], range[1]);
        assert.equal(high[0], range[0]);
        for (const [a, b] of [low, high]) {
          assert.ok(a >= 0 && b <= 1200 && b - a >= minGap);
          assert.equal((a % step) + (b % step), 0);
        }
      }
    }
  }
});

test("prices stay on the grid after tuning the gap or step", () => {
  assert.deepEqual(fitRange([300, 420], 50, 120), [300, 450]);
  assert.deepEqual(fitRange([300, 420], 20, 120), [300, 420]);
  for (let step = 10; step <= 50; step += 10) {
    for (let gap = 120; gap <= 360; gap += 60) {
      for (const low of [-1, 300, 790, 1140, 1201]) {
        const [a, b] = fitRange([low, 900], step, gap);
        assert.ok(a >= 0 && b <= 1200 && b - a >= gap);
        assert.equal((a % step) + (b % step), 0);
      }
    }
  }
});

const effects = [
  "tilt-card",
  "dock-magnification",
  "text-scramble",
  "like-burst",
  "swipe-stack",
  "scroll-text-reveal",
  "scroll-card-stack",
  "scroll-parallax",
  "scroll-image-zoom",
  "auto-hide-nav",
  "drag-stepper",
  "nav-indicator",
  "elastic-slider",
  "pull-to-refresh",
  "magnetic-knob",
  "range-slider",
  "cart-updates",
  "color-fan",
  "hue-wheel",
  "rgb-mixer",
  "image-magnifier",
  "mood-slider",
  "month-picker",
  "spring-checkbox",
  "ring-timer",
  "pull-cord-switch",
  "verification-code-input",
  "holographic-card",
  "trend-inspector",
  "character-counter",
  "expandable-status-pill",
  "image-comparison",
  "radial-menu",
  "expandable-card",
  "directional-reveal",
  "expanding-search",
  "infinite-marquee",
  "pixel-dissolve",
  "ring-gallery",
  "hanging-badge",
  "spring-rope",
  "bubble-collisions",
  "expandable-bento-grid",
  "horizontal-scroll-gallery",
  "scroll-path-drawing",
  "page-wipe",
  "kanban-drag-drop",
  "icon-morph",
  "notification-bell",
  "paper-plane-send",
  "click-ripple",
  "bookmark-toggle",
  "exploded-card",
  "floating-drag-card",
  "card-shuffle",
  "shared-element-transition",
  "text-on-path",
  "falling-letters",
  "text-repulsion",
  "starfield-warp",
  "floating-bokeh",
  "animated-contours",
  "particle-vortex",
  "collapsible-sidebar",
  "raised-tab-bar",
  "floating-toolbar",
  "number-stepper",
  "password-visibility",
  "star-rating",
  "image-blinds",
  "vinyl-player",
  "hover-zoom",
  "scroll-story",
  "page-slide",
  "scroll-focus",
  "collapsing-header",
  "reading-progress-ring",
  "skeleton-to-content",
  "undo-delete",
  "bulk-action-bar",
  "folding-breadcrumb",
  "date-range-picker",
  "time-adjuster",
  "file-dropzone",
  "status-badges",
  "sortable-table",
  "folder-tree",
  "split-resizer",
  "shortcut-recorder",
  "split-save",
  "period-bars",
  "command-palette",
  "light-pad",
  "revision-diff",
  "gantt-schedule",
  "comment-feed",
  "radar-profile",
  "waveform-seek",
  "multi-select-menu",
  "event-timeline",
  "uptime-history",
  "page-jump",
  "transfer-list",
  "gallery-lightbox",
  "rating-distribution",
  "avatar-group",
  "reply-thread",
  "unit-converter",
  "multi-step-form",
  "permission-matrix",
  "storage-quota",
  "highlight-search",
  "empty-library",
  "scene-presets",
  "composition-grid",
  "edge-dock",
  "view-flip",
  "hold-to-like",
  "aperture-control",
  "sunrise-clock",
  "radar-sweep",
  "mute-memory",
  "decibel-meter",
  "gaze-tracking",
  "type-pressure",
  "tear-off-ticket",
  "crosshair-reveal",
  "scroll-minimap",
  "prismatic-headline",
  "hanging-gallery",
  "noise-dissolve",
  "disc-carousel",
  "voxel-burst",
  "fractured-type",
  "curtain-menu",
  "scissor-reveal",
  "scroll-refraction",
];

test("hanging gallery advances at most one print from the release position", () => {
  assert.deepEqual([-200, -40, -39, 0, 39, 40, 200].map(galleryStep), [1, 1, 0, 0, 0, -1, -1]);
});

test("dissolve thresholds stay inside the transition at both roughness limits", () => {
  for (const roughness of [10, 100]) {
    const near = dissolveThreshold(0, 0, roughness);
    const far = dissolveThreshold(1, 1, roughness);
    assert.ok(near > 0 && far < 1 && near < far);
    assert.ok(dissolveThreshold(.5, .25, roughness) < dissolveThreshold(.5, .75, roughness));
  }
});

test("disc selection uses the release distance and wraps one slot at a time", () => {
  assert.deepEqual([-120, -36, -35, 0, 35, 36, 120].map(discStep), [1, 1, 0, 0, 0, -1, -1]);
});

test("voxel charging includes the exact deadline", () => {
  for (const ms of [400, 800, 1600]) {
    assert.equal(charged(ms - 1, ms), false);
    assert.equal(charged(ms, ms), true);
  }
});

test("fracture center stays inside the type", () => {
  assert.deepEqual([0, 32, 45, 68, 90].map(fractureHeight), [32, 32, 45, 68, 68]);
});

test("the scissors use the final percentage including the release threshold", () => {
  assert.deepEqual([69, 70, 100, 14].map(p => finishCut(p, 70)), [false, true, true, false]);
});

test("refraction is symmetric at the two edges and absent in the center", () => {
  assert.deepEqual([0, 50, 100, 168, 235, 285, 335].map(y => edgeShift(y, 20)), [20, 10, 0, 0, 0, 10, 20]);
});

test("ticket release uses the final distance and includes the threshold", () => {
  assert.deepEqual([-50, 47, 48, 49, 0].map(dx => ticketReady(dx, 48)), [false, false, true, true, false]);
});

test("crosshair snapping includes the edge even for an uneven final interval", () => {
  assert.deepEqual([-2, 64, 65, 106].map(v => snapAxis(v, 10)), [0, 60, 70, 100]);
  assert.deepEqual([94, 95, 99].map(v => snapAxis(v, 15)), [90, 100, 100]);
});

test("interactive and scroll effects preserve tuned values in links and all prompt combinations", () => {
  for (const slug of effects) {
    const module = promptModules.find(({ spec }) => spec.slug === slug);
    assert.ok(module, slug);
    const { spec, buildPrompt } = module;
    const params: Params = {};
    for (const param of spec.params) {
      if (param.kind === "boolean") {
        params[param.key] = !param.default;
        continue;
      }
      params[param.key] = Number((param.max - param.step).toFixed(3));
    }
    for (const stack of PROMPT_STACKS) {
      for (const lang of ["zh", "en"] as const) {
        for (const variant of VARIANTS) {
          const key = `${slug}/${stack}/${lang}/${variant}`;
          const state = { params, stack, variant, promptLang: lang };
          const query = writeEffectSearch("", spec, state);
          assert.deepEqual(readEffectPageState(query, spec, "zh").state, state, key);
          const prompt = buildPrompt({ params, stack, variant, lang });
          for (const param of spec.params) {
            const row = prompt
              .split("\n")
              .find((line) => line.includes(param.label[lang]) && line.includes(param.key));
            const expected =
              param.kind === "number"
                ? String(params[param.key])
                : stack === "auto" && lang === "zh"
                  ? params[param.key]
                    ? "开启"
                    : "关闭"
                  : params[param.key]
                    ? "on"
                    : "off";
            if (param.kind === "number" && param.unit) assert.ok(row?.includes(param.unit), key);
            assert.ok(row?.includes(expected), `${key} missing ${param.key}`);
          }
          if (variant === "retrofit") {
            const existingSource = "export function ExistingControl() { return null; }";
            assert.match(
              prompt,
              lang === "zh" ? /先向我索取完整组件/ : /Ask me to paste the full component/,
            );
            assert.ok(
              buildPrompt({ ...state, lang, existingSource }).includes(existingSource),
              key,
            );
          }
          for (const item of spec.checklist[lang]) assert.ok(prompt.includes(item), key);
        }
      }
    }
  }
});
