import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import {
  computeMagneticOffset,
  MAGNETIC,
} from "../content/effects/magnetic-button/constants";
import { buildMagneticPrompt } from "../content/effects/magnetic-button/prompt";
import { magneticButtonSpec } from "../content/effects/magnetic-button/spec";

test("magnetic pull is zero and continuous through the center with no singularity jump", () => {
  const radius = MAGNETIC.defaults.radius;
  const pull = MAGNETIC.defaults.pull;

  const center = computeMagneticOffset(0, 0, radius, pull);
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);
  assert.equal(center.ratio, 0);

  // Crossing the center from +1px to -1px must shift by a small linear delta,
  // never snapping from +pull to -pull.
  const right = computeMagneticOffset(1, 0, radius, pull);
  const left = computeMagneticOffset(-1, 0, radius, pull);
  assert.ok(right.x > 0 && right.x < 1, `expected tiny right offset, got ${right.x}`);
  assert.ok(left.x < 0 && left.x > -1, `expected tiny left offset, got ${left.x}`);
  assert.ok(
    Math.abs(right.x - left.x) < 1,
    `crossing center jumped by ${Math.abs(right.x - left.x)}px`,
  );
});

test("magnetic pull peaks at exactly pull and tapers smoothly to 0 at the field rim", () => {
  const radius = MAGNETIC.defaults.radius;
  const pull = MAGNETIC.defaults.pull;

  let maxMag = 0;
  let peakRatio = 0;
  for (let i = 0; i <= 1000; i++) {
    const d = (i / 1000) * radius;
    const { x, y } = computeMagneticOffset(d, 0, radius, pull);
    const mag = Math.hypot(x, y);
    if (mag > maxMag) {
      maxMag = mag;
      peakRatio = d / radius;
    }
    assert.ok(mag <= pull + 1e-9, `magnitude ${mag} exceeded pull ${pull}`);
  }

  assert.ok(
    Math.abs(maxMag - pull) < 1e-4,
    `peak magnitude ${maxMag} should match pull ${pull}`,
  );
  assert.ok(
    peakRatio > 0.6 && peakRatio < 0.66,
    `expected peak near 0.63 * radius, got ${peakRatio}`,
  );

  const nearRim = computeMagneticOffset(radius * 0.99, 0, radius, pull);
  assert.ok(
    Math.hypot(nearRim.x, nearRim.y) < pull * 0.1,
    `expected smooth taper near rim, got ${nearRim.x}`,
  );

  const atRim = computeMagneticOffset(radius, 0, radius, pull);
  assert.deepEqual(atRim, { x: 0, y: 0, ratio: 1 });

  const outside = computeMagneticOffset(radius + 20, 0, radius, pull);
  assert.deepEqual(outside, { x: 0, y: 0, ratio: 1 });
});

test("magnetic pull never overshoots the pointer across the entire slider parameter domain", () => {
  const radiusParam = magneticButtonSpec.params.find((p) => p.key === "radius");
  const pullParam = magneticButtonSpec.params.find((p) => p.key === "pull");
  assert.ok(radiusParam?.kind === "number" && pullParam?.kind === "number");

  for (let r = radiusParam.min; r <= radiusParam.max; r += radiusParam.step) {
    for (let pull = pullParam.min; pull <= pullParam.max; pull += 6) {
      for (const frac of [0.02, 0.25, 0.5, 0.63, 0.85, 0.98]) {
        const d = r * frac;
        const { x, y } = computeMagneticOffset(d * 0.6, d * 0.8, r, pull);
        const mag = Math.hypot(x, y);
        assert.ok(
          mag <= d + 1e-9,
          `offset ${mag} overtook pointer at d=${d} (r=${r}, pull=${pull})`,
        );
        assert.ok(
          mag <= pull + 1e-9,
          `offset ${mag} exceeded pull=${pull} (r=${r})`,
        );
      }
    }
  }
});

test("pull = 0 keeps zero offset while still reporting inside-field ratio for glow", () => {
  const inside = computeMagneticOffset(30, 40, 140, 0);
  assert.equal(inside.x, 0);
  assert.equal(inside.y, 0);
  assert.ok(inside.ratio > 0 && inside.ratio < 1);
});

test("MagneticButton implementation uses continuous useSpring and transform-only glow", async () => {
  const source = await readFile(
    path.join(process.cwd(), "components", "effects", "MagneticButton.tsx"),
    "utf8",
  );
  assert.match(source, /useSpring\(/);
  assert.doesNotMatch(source, /useMotionTemplate/);
  assert.match(source, /onPointerLeave=\{handleButtonLeave\}/);
  assert.match(source, /fieldRef\.current/);
});

test("zero pull disables the glow in both the detail rows and generated prompts", () => {
  const params = { ...MAGNETIC.defaults, pull: 0, glow: true };
  for (const lang of ["zh", "en"] as const) {
    const rows = magneticButtonSpec.extraRows?.(params, lang);
    assert.equal(rows?.find((row) => row.label === (lang === "zh" ? "光晕" : "Glow"))?.value,
      lang === "zh" ? "关闭" : "off");
    for (const variant of ["full", "compact", "retrofit"] as const) {
      const prompt = buildMagneticPrompt({
        stack: "react", lang, variant, params, existingSource: "<button />",
      });
      assert.match(prompt, lang === "zh" ? /光晕：不要做/ : /Glow: none/);
      assert.doesNotMatch(prompt, /hover scale and glow only|只保留悬停缩放与光晕/);
    }
  }
});
