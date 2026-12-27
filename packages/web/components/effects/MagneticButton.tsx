"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  computeMagneticOffset,
  MAGNETIC,
} from "@/content/effects/magnetic-button/constants";

export type MagneticButtonProps = {
  children: ReactNode;
  /** radius of the invisible field, in px */
  radius?: number;
  /** maximum offset toward the pointer, in px */
  pull?: number;
  stiffness?: number;
  damping?: number;
  /** hover scale, e.g. 1.03 */
  scale?: number;
  /** pointer-following glow layer */
  glow?: boolean;
  className?: string;
  onClick?: () => void;
};

const GLOW_GRADIENT = `radial-gradient(circle, ${MAGNETIC.glow.color}, transparent 65%)`;
const GLOW_HALF = MAGNETIC.glow.diameter / 2;

export function MagneticButton({
  children,
  radius = MAGNETIC.defaults.radius,
  pull = MAGNETIC.defaults.pull,
  stiffness = MAGNETIC.defaults.stiffness,
  damping = MAGNETIC.defaults.damping,
  scale = MAGNETIC.defaults.scale,
  glow = MAGNETIC.defaults.glow,
  className,
  onClick,
}: MagneticButtonProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inFieldRef = useRef(false);
  const hoveredRef = useRef(false);
  const pressedRef = useRef(false);
  const glowPlacedRef = useRef(false);
  const reduced = useReducedMotion();

  const springConfig = useMemo(
    () => ({ stiffness, damping, mass: MAGNETIC.mass }),
    [stiffness, damping],
  );
  const hoverSpringConfig = useMemo(
    () => ({
      stiffness: MAGNETIC.hoverSpring.stiffness,
      damping: MAGNETIC.hoverSpring.damping,
      mass: MAGNETIC.mass,
    }),
    [],
  );
  const glowSpringConfig = useMemo(
    () => ({
      stiffness: MAGNETIC.glowSpring.stiffness,
      damping: MAGNETIC.glowSpring.damping,
      mass: MAGNETIC.mass,
    }),
    [],
  );

  // Target MotionValues steered continuously by useSpring so rapid 120–240Hz
  // pointermove updates preserve analytical velocity with zero allocation.
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const rawGlowOpacity = useMotionValue(0);
  const glowActive = glow && pull > 0;
  const glowX = useMotionValue(-GLOW_HALF);
  const glowY = useMotionValue(-GLOW_HALF);

  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);
  const hoverScale = useSpring(rawScale, hoverSpringConfig);
  const glowOpacity = useSpring(rawGlowOpacity, glowSpringConfig);
  const labelX = useTransform(x, (value) => value * MAGNETIC.labelFollow);
  const labelY = useTransform(y, (value) => value * MAGNETIC.labelFollow);

  const syncScale = useCallback(() => {
    if (reduced) {
      rawScale.set(1);
      return;
    }
    if (pressedRef.current) {
      rawScale.set(MAGNETIC.touchScale);
      return;
    }
    rawScale.set(hoveredRef.current ? scale : 1);
  }, [rawScale, reduced, scale]);

  const placeGlow = useCallback(
    (clientX: number, clientY: number) => {
      const button = buttonRef.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const localWidth = button.offsetWidth || rect.width;
      const localHeight = button.offsetHeight || rect.height;
      const nextX = ((clientX - rect.left) / rect.width) * localWidth - GLOW_HALF;
      const nextY = ((clientY - rect.top) / rect.height) * localHeight - GLOW_HALF;
      glowX.set(nextX);
      glowY.set(nextY);
      glowPlacedRef.current = true;
    },
    [glowX, glowY],
  );

  const resetField = useCallback(() => {
    inFieldRef.current = false;
    hoveredRef.current = false;
    pressedRef.current = false;
    glowPlacedRef.current = false;
    rawX.set(0);
    rawY.set(0);
    rawScale.set(1);
    rawGlowOpacity.set(0);
  }, [rawGlowOpacity, rawScale, rawX, rawY]);

  useEffect(() => {
    if (reduced) {
      inFieldRef.current = false;
      hoveredRef.current = false;
      pressedRef.current = false;
      rawX.jump(0);
      rawY.jump(0);
      x.jump(0);
      y.jump(0);
      rawScale.jump(1);
      hoverScale.jump(1);
      rawGlowOpacity.jump(0);
      glowOpacity.jump(0);
      return;
    }
    syncScale();
    if (!glowActive) rawGlowOpacity.set(0);
    if (pull <= 0) {
      rawX.set(0);
      rawY.set(0);
    }
  }, [
    glowActive,
    glowOpacity,
    hoverScale,
    pull,
    rawGlowOpacity,
    rawScale,
    rawX,
    rawY,
    reduced,
    syncScale,
    x,
    y,
  ]);

  const updatePointer = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (reduced || event.pointerType === "touch") return;
      const field = fieldRef.current;
      if (!field) return;

      // Measure the static field wrapper (never the moving button) so the rest
      // center never drifts during mid-spring re-entry or page scroll.
      const rect = field.getBoundingClientRect();
      const layoutScale = radius > 0 ? rect.width / (radius * 2) || 1 : 1;
      const dx = (event.clientX - (rect.left + rect.width / 2)) / layoutScale;
      const dy = (event.clientY - (rect.top + rect.height / 2)) / layoutScale;
      const offset = computeMagneticOffset(dx, dy, radius, pull);
      const inside = offset.ratio < 1;

      if (!inside) {
        if (inFieldRef.current) {
          inFieldRef.current = false;
          rawX.set(0);
          rawY.set(0);
          if (!hoveredRef.current) rawGlowOpacity.set(0);
        }
        if (hoveredRef.current && glowActive) {
          placeGlow(event.clientX, event.clientY);
        }
        return;
      }

      inFieldRef.current = true;
      rawX.set(offset.x);
      rawY.set(offset.y);

      if (glowActive) {
        placeGlow(event.clientX, event.clientY);
        rawGlowOpacity.set(
          hoveredRef.current
            ? 1
            : MAGNETIC.glow.fieldOpacity * (1 - offset.ratio),
        );
      }
    },
    [glowActive, placeGlow, pull, radius, rawGlowOpacity, rawX, rawY, reduced],
  );

  const handleFieldEnter = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (reduced || event.pointerType === "touch") return;
      if (glowActive) placeGlow(event.clientX, event.clientY);
      updatePointer(event);
    },
    [glowActive, placeGlow, reduced, updatePointer],
  );

  const handleFieldLeave = useCallback(() => {
    resetField();
  }, [resetField]);

  const handleButtonEnter = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (reduced || event.pointerType === "touch") return;
      hoveredRef.current = true;
      syncScale();
      if (glowActive) {
        if (!glowPlacedRef.current) placeGlow(event.clientX, event.clientY);
        rawGlowOpacity.set(1);
      }
    },
    [glowActive, placeGlow, rawGlowOpacity, reduced, syncScale],
  );

  const handleButtonLeave = useCallback(() => {
    hoveredRef.current = false;
    pressedRef.current = false;
    syncScale();
    if (!inFieldRef.current) rawGlowOpacity.set(0);
  }, [rawGlowOpacity, syncScale]);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (reduced) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pressedRef.current = true;
      syncScale();
    },
    [reduced, syncScale],
  );

  const handlePointerUp = useCallback(() => {
    if (!pressedRef.current) return;
    pressedRef.current = false;
    syncScale();
  }, [syncScale]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (reduced || event.repeat) return;
      if (event.key !== " " && event.key !== "Enter") return;
      pressedRef.current = true;
      syncScale();
    },
    [reduced, syncScale],
  );

  const handleKeyUp = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key !== " " && event.key !== "Enter") return;
      pressedRef.current = false;
      syncScale();
    },
    [syncScale],
  );

  const handleBlur = useCallback(() => {
    pressedRef.current = false;
    syncScale();
  }, [syncScale]);

  return (
    <div
      ref={fieldRef}
      className="relative grid place-items-center rounded-full"
      style={{ width: radius * 2, height: radius * 2 }}
      onPointerEnter={handleFieldEnter}
      onPointerMove={updatePointer}
      onPointerLeave={handleFieldLeave}
      onPointerCancel={handleFieldLeave}
    >
      <motion.button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        style={{
          x,
          y,
          scale: hoverScale,
          height: MAGNETIC.button.height,
          paddingInline: MAGNETIC.button.paddingX,
          borderRadius: MAGNETIC.button.radius,
          background: MAGNETIC.button.bg,
          color: MAGNETIC.button.fg,
          fontSize: MAGNETIC.button.fontSize,
          fontWeight: MAGNETIC.button.fontWeight,
          letterSpacing: MAGNETIC.button.letterSpacing,
        }}
        onPointerEnter={handleButtonEnter}
        onPointerLeave={handleButtonLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={handleBlur}
        className={[
          "relative flex cursor-pointer touch-manipulation items-center justify-center overflow-hidden whitespace-nowrap",
          "select-none will-change-transform",
          "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#C9F45A]",
          className ?? "",
        ].join(" ")}
      >
        {glowActive ? (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 rounded-full will-change-transform"
            style={{
              width: MAGNETIC.glow.diameter,
              height: MAGNETIC.glow.diameter,
              x: glowX,
              y: glowY,
              opacity: glowOpacity,
              background: GLOW_GRADIENT,
            }}
          />
        ) : null}
        <motion.span
          className="relative z-10 inline-block will-change-transform"
          style={{ x: labelX, y: labelY }}
        >
          {children}
        </motion.span>
      </motion.button>
    </div>
  );
}
