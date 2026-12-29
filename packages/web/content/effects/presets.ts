import { defaultParams, normalizeParams, type EffectSpec, type Localized, type Params } from "./types";

export type EffectPreset = { id: string; label: Localized; params: Params };
type Pair = readonly [EffectPreset, EffectPreset];

const transitionPresets: Pair = [
  { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100 } },
  { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460 } },
];

// Only the two sets of overrides live here. Card previews have their own settings.
export const presetOverrides: Record<string, Pair> = {
  "magnetic-button": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { pull: 8, stiffness: 300, damping: 26 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { pull: 32, stiffness: 240, damping: 19 } },
  ],
  "spotlight-card": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { intensity: 0.12, tilt: 2, scale: 1.01 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { intensity: 0.38, tilt: 10, scale: 1.04 } },
  ],
  "staggered-text": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { stagger: 25, rise: 8, blur: 2 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { stagger: 65, rise: 36, blur: 10 } },
  ],
  "liquid-glass-button": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { bounce: 0.2, tint: 0.09 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { bounce: 0.9, tint: 0.19 } },
  ],
  "submit-button": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { shrinkMs: 220, checkMs: 180, bounceMs: 300 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { shrinkMs: 400, checkMs: 400, bounceMs: 600 } },
  ],
  "jelly-toggle": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { stretch: 0.24, maxStretch: 6, duration: 250 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { stretch: 0.5, maxStretch: 18, duration: 450 } },
  ],
  "hold-to-delete": [
    { id: "thin-ring", label: { zh: "细环", en: "Thin ring" }, params: { ringWidth: 2, resetMs: 120 } },
    { id: "thick-ring", label: { zh: "粗环", en: "Thick ring" }, params: { ringWidth: 5, resetMs: 280 } },
  ],
  "animated-number": [
    { id: "fast", label: { zh: "快速", en: "Fast" }, params: { duration: 240 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 840 } },
  ],
  "digit-roller": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 550, stagger: 15 } },
    { id: "extra-laps", label: { zh: "多圈", en: "Extra laps" }, params: { duration: 1450, stagger: 65, cycles: 2 } },
  ],
  "skeleton-shimmer": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { duration: 1900, sheen: 0.05 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { duration: 1100, sheen: 0.14 } },
  ],
  "stagger-list": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { rise: 4, stagger: 15, duration: 240 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { rise: 22, stagger: 55, duration: 420 } },
  ],
  "toast-exit": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { travel: 6, enterMs: 160, exitMs: 140 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { travel: 30, enterMs: 300, exitMs: 260 } },
  ],
  "nav-indicator": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 160, glow: false } },
    { id: "elastic", label: { zh: "弹性", en: "Elastic" }, params: { duration: 360, elastic: true } },
  ],
  "modal-entrance": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { offset: 2, scale: 1, panelMs: 160 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { offset: 18, scale: 0.94, panelMs: 320 } },
  ],
  "theme-reveal": [
    { id: "fast", label: { zh: "快速", en: "Fast" }, params: { duration: 220 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 560 } },
  ],
  "tilt-card": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { angle: 7, depth: 20, perspective: 1200 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { angle: 24, depth: 66, perspective: 650 } },
  ],
  "dock-magnification": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { magnification: 1.3, radius: 90 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { magnification: 2.3, radius: 185 } },
  ],
  "text-scramble": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { density: 40, frequency: 10, duration: 700 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { density: 100, frequency: 24, duration: 1600 } },
  ],
  "like-burst": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { count: 8, radius: 56, bounce: 1.15 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { count: 28, radius: 116, bounce: 1.55 } },
  ],
  "swipe-stack": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { angle: 6, gap: 8, scale: 0.97 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { angle: 22, gap: 20, scale: 0.86 } },
  ],
  "scroll-text-reveal": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { opacity: 60, blur: 0, width: 8 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { opacity: 20, blur: 1.2, width: 3 } },
  ],
  "scroll-card-stack": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { gap: 8, scale: 0.97 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { gap: 22, scale: 0.86 } },
  ],
  "scroll-parallax": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { ratio: 1.5, travel: 40, lag: 30 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { ratio: 4.5, travel: 95, lag: 140 } },
  ],
  "scroll-image-zoom": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { start: 0.8, radius: 16 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { start: 0.45, radius: 56 } },
  ],
  "auto-hide-nav": [
    { id: "fast", label: { zh: "快速", en: "Fast" }, params: { hideMs: 120, showMs: 100 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { hideMs: 360, showMs: 280 } },
  ],
  "drag-stepper": [
    { id: "fast-return", label: { zh: "快速回中", en: "Fast return" }, params: { returnMs: 80 } },
    { id: "slow-return", label: { zh: "缓慢回中", en: "Slow return" }, params: { returnMs: 340 } },
  ],
  "elastic-slider": [
    { id: "subtle", label: { zh: "轻微", en: "Subtle" }, params: { stretch: 12, returnMs: 160 } },
    { id: "bold", label: { zh: "强烈", en: "Bold" }, params: { stretch: 32, returnMs: 420 } },
  ],
  "pull-to-refresh": [
    { id: "fast-reset", label: { zh: "快速复位", en: "Fast reset" }, params: { returnMs: 120 } },
    { id: "slow-reset", label: { zh: "缓慢复位", en: "Slow reset" }, params: { returnMs: 400 } },
  ],
  "magnetic-knob": [
    { id: "fast-snap", label: { zh: "快速吸附", en: "Fast snap" }, params: { snapMs: 60 } },
    { id: "slow-snap", label: { zh: "缓慢吸附", en: "Slow snap" }, params: { snapMs: 340 } },
  ],
  "range-slider": [
    { id: "fine", label: { zh: "细调", en: "Fine" }, params: { step: 10 } },
    { id: "coarse", label: { zh: "粗调", en: "Coarse" }, params: { step: 30 } },
  ],
  "cart-updates": transitionPresets,
  "color-fan": transitionPresets,
  "hue-wheel": transitionPresets,
  "rgb-mixer": transitionPresets,
  "image-magnifier": transitionPresets,
  "mood-slider": transitionPresets,
  "month-picker": transitionPresets,
  "spring-checkbox": transitionPresets,
  "ring-timer": transitionPresets,
  "pull-cord-switch": transitionPresets,
  "verification-code-input": transitionPresets,
  "holographic-card": transitionPresets,
  "trend-inspector": transitionPresets,
  "character-counter": transitionPresets,
  "expandable-status-pill": transitionPresets,
  "image-comparison": transitionPresets,
  "radial-menu": transitionPresets,
  "expandable-card": transitionPresets,
  "directional-reveal": transitionPresets,
  "expanding-search": transitionPresets,
};

export function effectPresets(spec: EffectSpec, pair = presetOverrides[spec.slug]): EffectPreset[] {
  if (!pair || pair.length !== 2) throw new Error("Missing presets for " + spec.slug);
  const defaults = defaultParams(spec);
  const ids = new Set(["default"]);
  for (const { id, params } of pair) {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || ids.has(id)) throw new Error("Invalid preset id " + id);
    ids.add(id);
    for (const [key, value] of Object.entries(params)) {
      const def = spec.params.find(p => p.key === key);
      const error = "Invalid preset " + [spec.slug, id, key].join(".");
      if (!def || typeof value !== def.kind) throw new Error(error);
      if (def.kind === "number" && typeof value === "number") {
        const steps = (value - def.min) / def.step;
        if (!Number.isFinite(value) || value < def.min || value > def.max ||
            Math.abs(steps - Math.round(steps)) > 1e-8) throw new Error(error);
      }
    }
  }
  const expand = (preset: EffectPreset) => ({
    ...preset, params: normalizeParams(spec, { ...defaults, ...preset.params }),
  });
  const presets = [
    expand(pair[0]),
    { id: "default", label: { zh: "默认", en: "Default" }, params: defaults },
    expand(pair[1]),
  ];
  if (new Set(presets.map(p => JSON.stringify(p.params))).size !== presets.length) {
    throw new Error("Duplicate preset values for " + spec.slug);
  }
  return presets;
}

export function matchPreset(spec: EffectSpec, raw: Params, presets = effectPresets(spec)) {
  const values = normalizeParams(spec, raw);
  return presets.find(p => spec.params.every(({ key }) => values[key] === p.params[key]));
}
