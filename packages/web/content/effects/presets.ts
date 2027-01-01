import { defaultParams, normalizeParams, type EffectSpec, type Localized, type Params } from "./types";

export type EffectPreset = { id: string; label: Localized; params: Params };
type Pair = readonly [EffectPreset, EffectPreset];

const transitionPresets: Pair = [
  { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100 } },
  { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460 } },
];

const cyclePresets: Pair = [
  { id: "quick", label: { zh: "快速", en: "Quick" }, params: { period: 2400 } },
  { id: "slow", label: { zh: "缓慢", en: "Slow" }, params: { period: 8000 } },
];

// Only the two sets of overrides live here. Card previews have their own settings.
export const presetOverrides: Record<string, Pair> = {
  "folding-breadcrumb": transitionPresets,
  "date-range-picker": transitionPresets,
  "time-adjuster": transitionPresets,
  "file-dropzone": transitionPresets,
  "status-badges": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, lift: 2, spread: 4 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, lift: 12, spread: 16 } },
  ],
  "sortable-table": transitionPresets,
  "folder-tree": transitionPresets,
  "split-resizer": transitionPresets,
  "shortcut-recorder": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, stagger: 10, tilt: 4 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, stagger: 90, tilt: 20 } },
  ],
  "split-save": transitionPresets,
  "period-bars": transitionPresets,
  "command-palette": transitionPresets,
  "light-pad": transitionPresets,
  "revision-diff": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, shift: 18, stagger: 10 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, shift: 36, stagger: 120 } },
  ],
  "gantt-schedule": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, lift: 1, trail: 10 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, lift: 5, trail: 50 } },
  ],
  "comment-feed": transitionPresets,
  "radar-profile": transitionPresets,
  "waveform-seek": cyclePresets,
  "multi-select-menu": transitionPresets,
  "event-timeline": transitionPresets,
  "uptime-history": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, stagger: 5, threshold: 70 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, stagger: 65, threshold: 90 } },
  ],
  "page-jump": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, travel: 16, tilt: 6 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, travel: 56, tilt: 34 } },
  ],
  "transfer-list": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, arc: 4, stagger: 10, tilt: 2 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, arc: 20, stagger: 90, tilt: 16 } },
  ],
  "gallery-lightbox": transitionPresets,
  "rating-distribution": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, emphasis: 2, lift: 4 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, emphasis: 7, lift: 20 } },
  ],
  "avatar-group": transitionPresets,
  "reply-thread": transitionPresets,
  "unit-converter": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, pause: 120, precision: 2 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, pause: 400, precision: 5 } },
  ],
  "multi-step-form": transitionPresets,
  "permission-matrix": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, stagger: 20, burst: 12 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, stagger: 150, burst: 30 } },
  ],
  "storage-quota": transitionPresets,
  "highlight-search": transitionPresets,
  "empty-library": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, angle: 6, stagger: 10, fold: 20 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, angle: 22, stagger: 130, fold: 55 } },
  ],
  "scene-presets": transitionPresets,
  "composition-grid": transitionPresets,
  "edge-dock": transitionPresets,
  "view-flip": transitionPresets,
  "hold-to-like": transitionPresets,
  "aperture-control": transitionPresets,
  "sunrise-clock": transitionPresets,
  "radar-sweep": cyclePresets,
  "mute-memory": [
    { id: "snappy", label: { zh: "利落", en: "Snappy" }, params: { duration: 100, stagger: 10, amplitude: 14, memory: 25 } },
    { id: "relaxed", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 460, stagger: 90, amplitude: 32, memory: 70 } },
  ],
  "decibel-meter": transitionPresets,
  "gaze-tracking": transitionPresets,
  "type-pressure": transitionPresets,
  "tear-off-ticket": [
    { id: "short", label: { zh: "轻拉", en: "Light pull" }, params: { threshold: 28, duration: 200 } },
    { id: "long", label: { zh: "长拉", en: "Long pull" }, params: { threshold: 72, duration: 580 } },
  ],
  "crosshair-reveal": [
    { id: "fine", label: { zh: "细网格", en: "Fine grid" }, params: { grid: 5, duration: 80 } },
    { id: "coarse", label: { zh: "粗网格", en: "Coarse grid" }, params: { grid: 25, duration: 360 } },
  ],
  "prismatic-headline": [
    { id: "fine", label: { zh: "细笔", en: "Fine tip" }, params: { radius: 40, duration: 500 } },
    { id: "broad", label: { zh: "宽笔", en: "Broad tip" }, params: { radius: 112, duration: 1500 } },
  ],
  "hanging-gallery": [
    { id: "gentle", label: { zh: "轻摆", en: "Gentle" }, params: { angle: 6, duration: 520 } },
    { id: "sway", label: { zh: "大幅摆动", en: "Wide swing" }, params: { angle: 26, duration: 1360 } },
  ],
  "noise-dissolve": [
    { id: "soft", label: { zh: "平缓", en: "Subtle" }, params: { roughness: 15, duration: 600 } },
    { id: "rugged", label: { zh: "碎裂", en: "Ragged" }, params: { roughness: 90, duration: 1700 } },
  ],
  "disc-carousel": [
    { id: "flat", label: { zh: "平放", en: "Shallow" }, params: { tilt: 24, duration: 280 } },
    { id: "steep", label: { zh: "斜放", en: "Steep" }, params: { tilt: 64, duration: 800 } },
  ],
  "voxel-burst": [
    { id: "quick", label: { zh: "快速", en: "Quick" }, params: { holdMs: 400, duration: 700 } },
    { id: "slow", label: { zh: "慢蓄力", en: "Slow charge" }, params: { holdMs: 1400, duration: 1800 } },
  ],
  "fractured-type": [
    { id: "narrow", label: { zh: "细裂", en: "Fine" }, params: { gap: 6, duration: 120 } },
    { id: "wide", label: { zh: "错开", en: "Wide" }, params: { gap: 24, duration: 560 } },
  ],
  "curtain-menu": [
    { id: "together", label: { zh: "同步", en: "Together" }, params: { stagger: 0, duration: 200 } },
    { id: "cascade", label: { zh: "依次", en: "Cascade" }, params: { stagger: 100, duration: 600 } },
  ],
  "scissor-reveal": [
    { id: "easy", label: { zh: "轻剪", en: "Short cut" }, params: { threshold: 45, duration: 800 } },
    { id: "long", label: { zh: "长剪", en: "Long cut" }, params: { threshold: 85, duration: 1600 } },
  ],
  "scroll-refraction": [
    { id: "clear", label: { zh: "轻微", en: "Subtle" }, params: { dispersion: 6, distance: 400 } },
    { id: "prism", label: { zh: "强烈", en: "Strong" }, params: { dispersion: 28, distance: 960 } },
  ],
  "scroll-minimap": [
    { id: "narrow", label: { zh: "紧凑", en: "Compact" }, params: { width: 40, duration: 200 } },
    { id: "wide", label: { zh: "宽幅", en: "Wide" }, params: { width: 80, duration: 880 } },
  ],
  "infinite-marquee": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { period: 1200 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { period: 12000 } },
  ],
  "pixel-dissolve": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "ring-gallery": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "hanging-badge": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "spring-rope": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "bubble-collisions": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "expandable-bento-grid": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "horizontal-scroll-gallery": [
    { id: "short", label: { zh: "短程", en: "Short" }, params: { distance: 200 } },
    { id: "long", label: { zh: "长程", en: "Long" }, params: { distance: 800 } },
  ],
  "scroll-path-drawing": [
    { id: "short", label: { zh: "短程", en: "Short" }, params: { distance: 200 } },
    { id: "long", label: { zh: "长程", en: "Long" }, params: { distance: 800 } },
  ],
  "page-wipe": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "kanban-drag-drop": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "icon-morph": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "notification-bell": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "paper-plane-send": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "click-ripple": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "bookmark-toggle": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "exploded-card": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "floating-drag-card": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "card-shuffle": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "shared-element-transition": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "text-on-path": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { period: 1200 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { period: 12000 } },
  ],
  "falling-letters": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "text-repulsion": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "starfield-warp": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { period: 1200 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { period: 12000 } },
  ],
  "floating-bokeh": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { period: 1200 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { period: 12000 } },
  ],
  "animated-contours": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { period: 1200 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { period: 12000 } },
  ],
  "particle-vortex": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { period: 1200 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { period: 12000 } },
  ],
  "collapsible-sidebar": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "raised-tab-bar": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "floating-toolbar": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "number-stepper": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "password-visibility": [
    { id: "short", label: { zh: "利落", en: "Snappy" }, params: { duration: 160, stagger: 10, rise: 4, timeout: 4 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960, stagger: 55, rise: 14, timeout: 9 } },
  ],
  "star-rating": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "image-blinds": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "vinyl-player": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { period: 1200 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { period: 12000 } },
  ],
  "hover-zoom": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "scroll-story": [
    { id: "short", label: { zh: "短程", en: "Short" }, params: { distance: 200 } },
    { id: "long", label: { zh: "长程", en: "Long" }, params: { distance: 800 } },
  ],
  "page-slide": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "scroll-focus": [
    { id: "short", label: { zh: "短程", en: "Short" }, params: { distance: 200 } },
    { id: "long", label: { zh: "长程", en: "Long" }, params: { distance: 800 } },
  ],
  "collapsing-header": [
    { id: "short", label: { zh: "短程", en: "Short" }, params: { distance: 200 } },
    { id: "long", label: { zh: "长程", en: "Long" }, params: { distance: 800 } },
  ],
  "reading-progress-ring": [
    { id: "short", label: { zh: "短程", en: "Short" }, params: { distance: 200 } },
    { id: "long", label: { zh: "长程", en: "Long" }, params: { distance: 800 } },
  ],
  "skeleton-to-content": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "undo-delete": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
  "bulk-action-bar": [
    { id: "short", label: { zh: "快速", en: "Quick" }, params: { duration: 160 } },
    { id: "long", label: { zh: "舒缓", en: "Relaxed" }, params: { duration: 960 } },
  ],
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
    { id: "wave", label: { zh: "波浪", en: "Wave" }, params: { wave: true } },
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
  "color-fan": [transitionPresets[0], { id: "cards", label: { zh: "扑克牌", en: "Cards" }, params: { cards: true, spread: 48, duration: 320 } }],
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
  "spring-bottom-sheet": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { snapCount: 2 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { snapCount: 4 } },
  ],
  "reorder-list": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { itemCount: 3 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { itemCount: 6 } },
  ],
  "accordion": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { itemCount: 2 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { itemCount: 5 } },
  ],
  "spring-carousel": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { cardCount: 3 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { cardCount: 6 } },
  ],
  "copy-confirmation": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { holdMs: 600 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { holdMs: 2400 } },
  ],
  "upload-progress": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { size: 56 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { size: 96 } },
  ],
  "input-error-shake": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { shakes: 2 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { shakes: 6 } },
  ],
  "fly-to-cart": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { flyMs: 400 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { flyMs: 1200 } },
  ],
  "gooey-menu": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { openMs: 200 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { openMs: 600 } },
  ],
  "moving-border-button": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { speed: 1 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { speed: 8 } },
  ],
  "mesh-gradient": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { speed: 4 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { speed: 24 } },
  ],
  "aurora-background": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { speed: 6 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { speed: 30 } },
  ],
  "particle-network": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { count: 14 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { count: 40 } },
  ],
  "spotlight-grid": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { cell: 14 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { cell: 28 } },
  ],
  "ripple-distortion": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { ripples: 2 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { ripples: 6 } },
  ],
  "slide-to-confirm": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { distance: 60 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { distance: 100 } },
  ],
  "adaptive-dropdown": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { width: 180 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { width: 300 } },
  ],
  "animated-tag-input": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { maxTags: 3 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { maxTags: 6 } },
  ],
  "particle-text": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { count: 60 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { count: 160 } },
  ],
  "variable-font-hover": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { weight: 300 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { weight: 800 } },
  ],
  "elastic-tabs": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { duration: 220 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { duration: 600 } },
  ],
  "segmented-slider": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { duration: 160 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { duration: 480 } },
  ],
  "draw-checkbox": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { size: 28 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { size: 44 } },
  ],
  "radial-progress": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { size: 72 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { size: 112 } },
  ],
  "corner-peel": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { corner: 36 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { corner: 72 } },
  ],
  "swipe-to-delete": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { threshold: 40 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { threshold: 80 } },
  ],
  "cursor-trail": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { count: 8 } },
    { id: "images", label: { zh: "图片", en: "Images" }, params: { images: true, count: 8, spacing: 20 } },
  ],
  "flip-card-reveal": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { flipMs: 300 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { flipMs: 800 } },
  ],
  "confetti-burst": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { count: 20 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { count: 60 } },
  ],
  "progress-steps": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { steps: 3 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { steps: 5 } },
  ],
  "gradient-text-sweep": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { sweepMs: 500 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { sweepMs: 1800 } },
  ],
  "typewriter-dialog": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { typeMs: 40 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { typeMs: 120 } },
  ],
  "split-flap-board": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { flipMs: 160 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { flipMs: 480 } },
  ],
  "clip-reveal-headline": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { split: 30 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { split: 70 } },
  ],
  "cursor-invert-text": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { radius: 40 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { radius: 100 } },
  ],
  "moving-underline-links": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { thickness: 1 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { thickness: 4 } },
  ],
  "rotating-word-slot": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { holdMs: 1200 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { holdMs: 3000 } },
  ],
  "text-sticker-highlight": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { duration: 200 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { duration: 600 } },
  ],
  "spring-tooltip": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { offset: 6 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { offset: 16 } },
  ],
  "masonry-filter": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { items: 6 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { items: 12 } },
  ],
  "scroll-progress-line": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { height: 2 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { height: 6 } },
  ],
  "scroll-velocity-skew": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { maxSkew: 1 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { maxSkew: 8 } },
  ],
  "scroll-gallery-drift": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { drift: 20 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { drift: 70 } },
  ],
  "scroll-curtain-reveal": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { maxGap: 40 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { maxGap: 90 } },
  ],
  "scroll-number-steps": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { threshold: 30 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { threshold: 70 } },
  ],
  "scroll-squiggle-progress": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { amplitude: 6 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { amplitude: 18 } },
  ],
  "animated-plan-cards": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { cards: 2 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { cards: 4 } },
  ],
  "progressive-image-blur": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { blur: 8 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { blur: 24 } },
  ],
  "expanding-panels": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { panels: 3 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { panels: 5 } },
  ],
  "floating-label-input": [
    { id: "tight", label: { zh: "紧凑", en: "Tight" }, params: { offset: 10 } },
    { id: "loose", label: { zh: "舒展", en: "Loose" }, params: { offset: 20 } },
  ],
};

export function effectPresets(spec: EffectSpec, pair = spec.catalog?.presets ?? presetOverrides[spec.slug]): EffectPreset[] {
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
