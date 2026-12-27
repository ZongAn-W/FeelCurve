import assert from "node:assert/strict";
import test from "node:test";
import { dockLayout } from "../components/effects/DockMagnification";
import { burstPoint } from "../components/effects/LikeBurst";
import { swipeDirection } from "../components/effects/SwipeStack";
import { scrambleFrame, splitGraphemes } from "../components/effects/TextScramble";
import { tiltAxis } from "../components/effects/TiltCard";
import { DOCK, DOCK_GAP } from "../content/effects/dock-magnification/constants";
import { promptModules } from "../content/effects/prompt-modules";
import { PROMPT_STACKS, VARIANTS, type Params } from "../content/effects/types";
import { readEffectPageState, writeEffectSearch } from "../lib/effect-url";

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
];

test("interactive and scroll effects preserve tuned values in links and all 300 prompt combinations", () => {
  for (const slug of effects) {
    const module = promptModules.find(({ spec }) => spec.slug === slug);
    assert.ok(module, slug);
    const { spec, buildPrompt } = module;
    const params: Params = {};
    for (const param of spec.params) {
      assert.equal(param.kind, "number");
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
            assert.ok(row?.includes(String(params[param.key])), `${key} missing ${param.key}`);
          }
          for (const item of spec.checklist[lang]) assert.ok(prompt.includes(item), key);
        }
      }
    }
  }
});
