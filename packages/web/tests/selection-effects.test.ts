import assert from "node:assert/strict";
import test from "node:test";
import { countCharacters } from "../components/effects/CharacterCounter";
import { edgeVector } from "../components/effects/DirectionalReveal";
import { hueAt } from "../components/effects/HueWheel";
import { sampleColor } from "../components/effects/ImageMagnifier";
import { monthDays } from "../components/effects/MonthPicker";
import { rgbHex } from "../components/effects/RgbMixer";
import { dialSeconds } from "../components/effects/RingTimer";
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

test("a calendar handles leap centuries, short months and year boundaries", () => {
  assert.equal(monthDays(2000, 1), 29);
  assert.equal(monthDays(2100, 1), 28);
  assert.equal(monthDays(2024, 1), 29);
  assert.equal(monthDays(2026, 3), 30);
  assert.equal(monthDays(2026, -1), 31);
  assert.equal(monthDays(2026, 12), 31);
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
