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
]);

export const stacks = ["auto", "react", "vanilla", "gsap", "vue"];
export const variants = ["full", "compact", "retrofit"];
