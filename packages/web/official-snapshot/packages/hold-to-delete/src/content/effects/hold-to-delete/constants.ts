/**
 * Shared numbers for the HoldToDelete demo and every prompt variant.
 * The button box is fixed; the three tunables change the hold gesture and
 * how the progress ring is drawn.
 */
export const HOLD = {
  button: {
    width: 216,
    height: 52,
    radius: 14,
    fontSize: 13,
    gap: 10,
    paddingX: 16,
  },
  icon: {
    size: 18,
    stroke: 1.8,
  },
  ring: {
    /** the ring hugs the button box; this is its stroke-box outset */
    outset: 4,
    /** perimeter of the rect in SVG user units, used for dasharray math */
    circumference: 2 * (216 + 52),
    /** partial ring: visible from the top, clockwise */
    startAngle: 90,
  },
  colors: {
    idle: {
      background: "light-dark(#fff, #412a2a)",
      text: "light-dark(#09090b, #ffb6a4)",
    },
    holding: {
      background: "light-dark(#ffdcd4, #63332e)",
      text: "light-dark(#92291e, #ffe0d9)",
    },
    deleted: {
      background: "light-dark(#def4e8, #203b31)",
      text: "light-dark(#116747, #86ebbd)",
    },
    ringProgress: "light-dark(#ba3f30, #ff917d)",
    durationBackground: "#eceef2",
    durationText: "#292a30",
  },
  defaults: {
    holdMs: 1500,
    resetMs: 180,
    ringWidth: 3,
  },
};
