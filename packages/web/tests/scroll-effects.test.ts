import assert from "node:assert/strict";
import test from "node:test";
import { navState } from "../components/effects/AutoHideNav";
import { cardPose } from "../components/effects/ScrollCardStack";
import { parallaxStep } from "../components/effects/ScrollParallax";
import { zoomPose } from "../components/effects/ScrollImageZoom";
import { clampProgress } from "../components/effects/ScrollScene";
import { readingUnits, unitLight } from "../components/effects/ScrollTextReveal";
import { liveModules } from "../content/effects/registry";
import { filterEffectModules } from "../lib/effect-catalog";

test("the scroll effects are searchable in both languages", () => {
  const scroll = liveModules.filter(({ spec }) => spec.category === "scroll");
  assert.equal(scroll.length, 20);
  for (const term of ["滚动", "scroll"]) {
    const results = filterEffectModules(liveModules, term, "all");
    for (const effect of scroll) assert.ok(results.includes(effect));
  }
});

test("text retains graphemes, punctuation and word spacing without blank steps", () => {
  assert.deepEqual(readingUnits("山林。"), ["山", "林。"]);
  assert.deepEqual(readingUnits("Cafe\u0301,  lake!"), ["Cafe\u0301,  ", "lake!"]);
});

test("progress clamps overscroll and reveal width controls overlapping units", () => {
  assert.equal(clampProgress(-0.2), 0);
  assert.equal(clampProgress(1.2), 1);
  for (const width of [1, 5, 12]) {
    for (let i = 0; i < 9; i++) {
      assert.equal(unitLight(i, 9, 0, width), 0);
      assert.equal(unitLight(i, 9, 1, width), 1);
    }
    assert.equal(unitLight(4, 9, 0.5, width), 0.5);
  }
  assert.equal(unitLight(3, 9, 0.5, 1), 1);
  assert.equal(unitLight(3, 9, 0.5, 5), 0.7);
});

test("the stack settles at the correct depth and entry position", () => {
  const pose = (i: number, phase: number) => cardPose(i, phase, 12, 0.9);
  assert.deepEqual(pose(0, 0), { entry: 0, y: 0, scale: 1 });
  assert.equal(pose(2, 0).entry, 1);
  assert.equal(pose(1, 0.5).entry, 0.5);
  assert.deepEqual(pose(1, 1), { entry: 0, y: 12, scale: 1 });
  assert.equal(pose(0, 2).scale, 0.9 ** 2);
  assert.deepEqual(pose(2, 2), { entry: 0, y: 24, scale: 1 });
});

test("image scale and radius share one reversible progress value", () => {
  const pose = (p: number) => zoomPose(p, 0.5, 40);
  assert.deepEqual(pose(0), { scale: 0.5, radius: 40 });
  assert.deepEqual(pose(0.5), { scale: 0.75, radius: 20 });
  assert.deepEqual(pose(1), { scale: 1, radius: 0 });
});

test("navigation accumulates small steps, ignores jitter, and resets at the top", () => {
  let state = { hidden: false, anchor: 0 };
  const move = (top: number) => {
    state = navState(state.anchor, state.hidden, top, 35);
    return state.hidden;
  };
  assert.deepEqual([8, 19, 27, 34, 35].map(move), [false, false, false, false, true]);
  assert.deepEqual([90, 86, 92, 58, 57].map(move), [true, true, true, true, false]);
  assert.deepEqual([44, 78, 79].map(move), [false, false, true]);
  assert.equal(move(-4), false);
  assert.equal(state.anchor, 0);
});

test("leading spaces and opening punctuation do not consume a scroll step", () => {
  assert.deepEqual(readingUnits("  “Lake!”"), ["  “Lake!”"]);
  assert.deepEqual(readingUnits("  山，林。"), ["  山，", "林。"]);
  assert.deepEqual(readingUnits("A 👩‍💻!"), ["A ", "👩‍💻!"]);
});

test("parallax respects elapsed time, reversals, zero lag and the stop tolerance", () => {
  const first = parallaxStep(0, 100, 16, 80);
  assert.ok(first > 0 && first < 100);
  assert.ok(Math.abs(parallaxStep(first, 100, 16, 80) - parallaxStep(0, 100, 32, 80)) < 1e-9);
  assert.ok(parallaxStep(first, 0, 16, 80) < first);
  assert.equal(parallaxStep(50, 0, 0, 0), 0);
  assert.equal(parallaxStep(0.049, 0, 0, 300), 0);
  assert.equal(parallaxStep(40, 70, -2, 80), 40);
});

test("overscroll never inverts zoom corners or shrinks beyond the start", () => {
  assert.deepEqual(zoomPose(-0.2, 0.3, 90), { scale: 0.3, radius: 90 });
  assert.deepEqual(zoomPose(1.2, 0.3, 90), { scale: 1, radius: 0 });
});
