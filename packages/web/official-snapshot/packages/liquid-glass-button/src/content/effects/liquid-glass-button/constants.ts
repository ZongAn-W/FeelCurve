/**
 * Every constant shared by the LiquidGlassButton demo and its prompt.
 * The glass is described by numbers so the prompt can reproduce it exactly.
 */
export const GLASS = {
  button: {
    width: 304,
    height: 68,
    radius: 34,
    paddingX: 10,
  },
  icon: {
    size: 44,
    radius: 22,
    glyph: 22,
  },
  arrow: {
    size: 28,
    radius: 14,
    glyph: 12,
  },
  label: {
    size: 15,
    weight: 600,
    tracking: "-0.01em",
    lineHeight: 1.16,
    subSize: 11,
    subWeight: 500,
    subColor: "rgba(255, 255, 255, 0.8)",
  },
  rim: {
    width: 1,
    color: "rgba(255, 255, 255, 0.38)",
    highlight: "rgba(255, 255, 255, 0.78)",
  },
  sheen: {
    size: 170,
    color: "rgba(255, 255, 255, 0.6)",
    opacity: 0.85,
  },
  backdrop: {
    saturate: 1.8,
    brightness: 1.03,
  },
  squash: {
    x: 0.05,
    y: 0.14,
  },
  hover: {
    lift: 2,
    scale: 1.02,
    arrowShift: 2,
  },
  spring: {
    mass: 0.7,
    pressStiffness: 640,
    pressDamping: 34,
    releaseStiffness: 460,
    releaseDampingBase: 36,
    releaseDampingBounce: 22,
    hoverStiffness: 300,
    hoverDamping: 26,
  },
  defaults: {
    blur: 10,
    tint: 0.13,
    bounce: 0.6,
    highlight: true,
  },
};
