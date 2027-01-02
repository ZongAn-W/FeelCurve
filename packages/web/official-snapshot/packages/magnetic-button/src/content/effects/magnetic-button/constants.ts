/**
 * Every constant shared by the MagneticButton demo and its prompt.
 * Keep visual / timing values here so the two cannot drift apart.
 */
const FALLOFF = 3;
/**
 * Normalization factor so `t * (1 - t^falloff)` peaks at exactly 1.0
 * (at `t = (falloff + 1)^(-1 / falloff)`, ~0.63 for falloff = 3).
 */
const PEAK_SCALE = ((FALLOFF + 1) / FALLOFF) * Math.pow(FALLOFF + 1, 1 / FALLOFF);

export const MAGNETIC = {
  labelFollow: 0.35,
  mass: 1,
  falloff: FALLOFF,
  peakScale: PEAK_SCALE,
  touchScale: 0.98,
  hoverSpring: { stiffness: 360, damping: 24 },
  glowSpring: { stiffness: 320, damping: 28 },
  glow: {
    diameter: 220,
    color: "rgba(201, 244, 90, 0.34)",
    fieldOpacity: 0.55,
  },
  button: {
    height: 56,
    paddingX: 32,
    radius: 999,
    bg: "light-dark(#FFFFFF, #F2F0E9)",
    fg: "#0B0C0E",
    fontSize: 16,
    fontWeight: 500,
    letterSpacing: "-0.01em",
  },
  defaults: {
    radius: 140,
    pull: 16,
    stiffness: 260,
    damping: 20,
    scale: 1.03,
    glow: true,
  },
};

/**
 * Smooth radial pull with zero center singularity and zero boundary jump:
 *   t = distance / radius
 *   offset = (delta / radius) * peakScale * (1 - t^falloff) * pull
 *
 * At the center (t = 0) offset is 0 with linear tracking; around the button
 * rim (t ≈ 0.63) it reaches exactly `pull`; at the field rim (t = 1) it
 * tapers smoothly back to 0.
 */
export function computeMagneticOffset(
  dx: number,
  dy: number,
  radius: number,
  pull: number,
): { x: number; y: number; ratio: number } {
  if (radius <= 0) {
    return { x: 0, y: 0, ratio: 1 };
  }
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) {
    return { x: 0, y: 0, ratio: 1 };
  }
  const t = distance / radius;
  if (pull <= 0) {
    return { x: 0, y: 0, ratio: t };
  }
  const weight = MAGNETIC.peakScale * (1 - Math.pow(t, MAGNETIC.falloff));
  const scale = (weight * pull) / radius;
  return {
    x: dx * scale,
    y: dy * scale,
    ratio: t,
  };
}
