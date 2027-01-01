import assert from "node:assert/strict";
import test from "node:test";
import { countCharacters } from "../components/effects/CharacterCounter";
import { edgeVector } from "../components/effects/DirectionalReveal";
import { hueAt, hueHex } from "../components/effects/HueWheel";
import { sampleColor, samplePoint } from "../components/effects/ImageMagnifier";
import { monthDays } from "../components/effects/MonthPicker";
import { rgbHex, rgbRamp } from "../components/effects/RgbMixer";
import { dialSeconds, remainingMs } from "../components/effects/RingTimer";
import { nearestDay } from "../components/effects/TrendInspector";
import { codeDigits } from "../components/effects/VerificationCodeInput";

test("hue wraps clockwise at the top and ignores an ambiguous center", () => {
  assert.equal(hueAt(-1, -60, 90), 359);
  assert.equal(hueAt(1, -60, 90), 1);
  assert.equal(hueAt(0, -70, 90), 0);
  assert.equal(hueAt(-60, 0, 0), 270);
  assert.equal(hueAt(3.99, 0, 42), 42);
  assert.equal(hueAt(4, 0, 42), 90);
});

test("the RGB swatch and magnifier preserve channel order and round once", () => {
  assert.equal(rgbHex([105, 150, 200]), "#6996C8");
  assert.equal(rgbHex([0, 15, 255]), "#000FFF");
  assert.equal(sampleColor({ x: 0, y: 0 }), "#FFB440");
  assert.equal(sampleColor({ x: 100, y: 0 }), "#5040FF");
  assert.equal(sampleColor({ x: 50, y: 50 }), "#543D50");
  assert.equal(sampleColor({ x: 100, y: 100 }), "#000000");
});

test("wheel swatches match the fixed HSL saturation and lightness across the seam", () => {
  assert.equal(hueHex(0), "#E92020");
  assert.equal(hueHex(210), "#2085E9");
  assert.equal(hueHex(360), hueHex(0));
  assert.equal(hueHex(-30), hueHex(330));
});

test("RGB tracks vary only the selected channel across the entire sRGB range", () => {
  const rgb = [100, 150, 200];
  assert.equal(rgbRamp(rgb, 0), "linear-gradient(to right in srgb, #0096C8, #FF96C8)");
  assert.equal(rgbRamp(rgb, 1), "linear-gradient(to right in srgb, #6400C8, #64FFC8)");
  assert.equal(rgbRamp(rgb, 2), "linear-gradient(to right in srgb, #649600, #6496FF)");
  assert.deepEqual(rgb, [100, 150, 200]);
});

test("the sampler clamps outside the image and retains its point on a collapsed surface", () => {
  const rect = { left: 40, top: 60, width: 220, height: 120 };
  const point = { x: 50, y: 50 };
  assert.equal(samplePoint(150, 120, rect, point), point);
  assert.equal(samplePoint(12, 15, { ...rect, width: 0 }, point), point);
  assert.deepEqual(samplePoint(0, 0, rect, point), { x: 0, y: 0 });
  assert.deepEqual(samplePoint(270, 192, rect, point), { x: 100, y: 100 });
  assert.deepEqual(samplePoint(163, 90, rect, point), { x: 56, y: 25 });
});

test("a calendar handles leap centuries, short months and year boundaries", () => {
  assert.equal(monthDays(2000, 1), 29);
  assert.equal(monthDays(2100, 1), 28);
  assert.equal(monthDays(2024, 1), 29);
  assert.equal(monthDays(2026, 3), 30);
  assert.equal(monthDays(2026, -1), 31);
  assert.equal(monthDays(2026, 12), 31);
});

test("pausing a countdown preserves the partial second and clamps overdue ticks", () => {
  const paused = remainingMs(25_000, 789);
  assert.equal(paused, 24_211);
  const resumed = 15_000 + paused;
  assert.equal(Math.ceil(remainingMs(resumed, 15_210) / 1000), 25);
  assert.equal(Math.ceil(remainingMs(resumed, 15_211) / 1000), 24);
  assert.equal(remainingMs(resumed, 50_000), 0);
});

test("timer snaps on both sides of a tick and treats the top as an hour", () => {
  const dial = (minutes: number) => dialSeconds(minutes * Math.PI / 30, 5);
  assert.equal(dial(0), 3600);
  assert.equal(dial(0.01), 300);
  assert.equal(dial(-0.01), 3600);
  assert.equal(dial(12.49), 600);
  assert.equal(dial(12.51), 900);
  assert.equal(dial(-15), 2700);
});

test("chart hit testing accounts for both SVG insets and the half-day boundary", () => {
  assert.equal(nearestDay(-1, 6), 0);
  assert.equal(nearestDay(29.9 / 240, 6), 0);
  assert.equal(nearestDay(30 / 240, 6), 1);
  assert.equal(nearestDay(0.5, 6), 3);
  assert.equal(nearestDay(1.1, 6), 6);
});

test("form fields count grapheme clusters and preserve leading zeroes in codes", () => {
  assert.equal(countCharacters("👩‍💻你好"), 3);
  assert.equal(countCharacters("a\u0301\n🇺🇸"), 3);
  assert.equal(countCharacters(""), 0);
  assert.equal(codeDigits("12a34567"), "123456");
  assert.equal(codeDigits("00-01 20"), "000120");
  assert.equal(codeDigits("a"), "");
});

test("each mask edge uses the nearest normalized side", () => {
  assert.equal(edgeVector(0.19, 0.2, 110), "-110%,0");
  assert.equal(edgeVector(0.21, 0.2, 110), "0,-110%");
  assert.equal(edgeVector(0.6, 0.95, 115), "0,115%");
  assert.equal(edgeVector(1.01, 0.6, 115), "115%,0");
});
