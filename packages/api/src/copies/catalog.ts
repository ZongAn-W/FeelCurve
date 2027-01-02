// The API deploys independently. A web test compares this list with livePromptModules.
export const liveSlugs = new Set([
  "magnetic-button", "spotlight-card", "staggered-text", "liquid-glass-button",
  "submit-button", "jelly-toggle", "hold-to-delete", "animated-number",
  "digit-roller", "skeleton-shimmer", "stagger-list", "toast-exit",
  "nav-indicator", "modal-entrance", "theme-reveal", "tilt-card",
  "dock-magnification", "text-scramble", "like-burst", "swipe-stack",
  "scroll-text-reveal", "scroll-card-stack", "scroll-parallax", "scroll-image-zoom",
  "auto-hide-nav", "drag-stepper", "elastic-slider", "pull-to-refresh",
  "magnetic-knob", "range-slider",
  "cart-updates", "color-fan", "hue-wheel", "rgb-mixer", "image-magnifier",
  "mood-slider", "month-picker", "spring-checkbox", "ring-timer", "pull-cord-switch",
  "verification-code-input", "holographic-card", "trend-inspector", "character-counter",
  "expandable-status-pill", "image-comparison", "radial-menu", "expandable-card",
  "directional-reveal", "expanding-search",
  "spring-bottom-sheet", "reorder-list", "accordion", "spring-carousel",
  "copy-confirmation", "upload-progress", "input-error-shake", "fly-to-cart",
  "gooey-menu", "moving-border-button", "mesh-gradient", "aurora-background",
  "particle-network", "spotlight-grid", "ripple-distortion", "slide-to-confirm",
  "adaptive-dropdown", "animated-tag-input", "particle-text", "variable-font-hover",
  "elastic-tabs", "segmented-slider", "draw-checkbox", "radial-progress",
  "corner-peel", "swipe-to-delete", "cursor-trail", "flip-card-reveal",
  "confetti-burst", "progress-steps", "gradient-text-sweep", "typewriter-dialog",
  "split-flap-board", "clip-reveal-headline", "cursor-invert-text", "moving-underline-links",
  "rotating-word-slot", "text-sticker-highlight", "spring-tooltip", "masonry-filter",
  "scroll-progress-line", "scroll-velocity-skew", "scroll-gallery-drift", "scroll-curtain-reveal",
  "scroll-number-steps", "scroll-squiggle-progress", "animated-plan-cards", "progressive-image-blur",
  "expanding-panels", "floating-label-input",
  "infinite-marquee", "pixel-dissolve",
  "ring-gallery", "hanging-badge", "spring-rope", "bubble-collisions",
  "expandable-bento-grid", "horizontal-scroll-gallery", "scroll-path-drawing",
  "page-wipe", "kanban-drag-drop", "icon-morph", "notification-bell",
  "paper-plane-send", "click-ripple", "bookmark-toggle",
  "exploded-card", "floating-drag-card", "card-shuffle", "shared-element-transition",
  "text-on-path", "falling-letters", "text-repulsion",
  "starfield-warp", "floating-bokeh", "animated-contours",
  "particle-vortex", "collapsible-sidebar", "raised-tab-bar", "floating-toolbar",
  "number-stepper", "password-visibility", "star-rating", "image-blinds",
  "vinyl-player", "hover-zoom", "scroll-story", "page-slide",
  "scroll-focus", "collapsing-header", "reading-progress-ring", "skeleton-to-content",
  "undo-delete", "bulk-action-bar",
  "folding-breadcrumb", "date-range-picker", "time-adjuster", "file-dropzone",
  "status-badges", "sortable-table", "folder-tree", "split-resizer",
  "shortcut-recorder", "split-save", "period-bars", "command-palette",
  "light-pad", "revision-diff", "gantt-schedule", "comment-feed",
  "radar-profile", "waveform-seek", "multi-select-menu", "event-timeline",
  "uptime-history", "page-jump", "transfer-list", "gallery-lightbox",
  "rating-distribution", "avatar-group", "reply-thread", "unit-converter",
  "multi-step-form", "permission-matrix", "storage-quota", "highlight-search",
  "empty-library", "scene-presets", "composition-grid", "edge-dock",
  "view-flip", "hold-to-like", "aperture-control",
  "sunrise-clock", "radar-sweep",
  "mute-memory", "decibel-meter",
  "gaze-tracking", "type-pressure",
  "tear-off-ticket", "crosshair-reveal", "scroll-minimap",
  "prismatic-headline", "hanging-gallery", "noise-dissolve",
  "disc-carousel", "voxel-burst", "fractured-type",
  "curtain-menu", "scissor-reveal", "scroll-refraction",
]);

// Keep the reserved official namespace separate from the mutable live catalog.
// Snapshot-only slugs stay reserved even while their packages are local-only.
export const officialSlugs = new Set([
  ...liveSlugs,
  "native-switch",
  "prism-orbit",
  "react-switch",
]);

// The deployed API uses one process. Preserve legacy slug handling until the initial import.
export let catalogActive=false;
export function installCatalog(slugs:string[]){
  liveSlugs.clear();
  slugs.forEach(slug=>liveSlugs.add(slug));
  catalogActive=true;
}

export const stacks = ["auto", "react", "vanilla", "gsap", "vue"];
export const variants = ["full", "compact", "retrofit"];
