"use client";

import Link from "next/link";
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
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  computeMagneticOffset,
  MAGNETIC,
} from "@/content/effects/magnetic-button/constants";
import styles from "./MagneticLink.module.css";

const GLOW_HALF = MAGNETIC.glow.diameter / 2;
const SPRING = {
  stiffness: MAGNETIC.defaults.stiffness,
  damping: MAGNETIC.defaults.damping,
  mass: MAGNETIC.mass,
};
const HOVER_SPRING = {
  stiffness: MAGNETIC.hoverSpring.stiffness,
  damping: MAGNETIC.hoverSpring.damping,
  mass: MAGNETIC.mass,
};
const GLOW_SPRING = {
  stiffness: MAGNETIC.glowSpring.stiffness,
  damping: MAGNETIC.glowSpring.damping,
  mass: MAGNETIC.mass,
};

type MagneticLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

type MagneticButtonProps = {
  onClick: () => void;
  ariaControls?: string;
  children: ReactNode;
  className?: string;
};

type MagneticActionProps = {
  href?: string;
  onClick?: () => void;
  ariaControls?: string;
  children: ReactNode;
  className?: string;
};

/**
 * A site action with the same pull, spring and label parallax as the Magnetic
 * Button effect. The field is measured around the static wrapper while pointer
 * movement is read at window level, so the hit area never covers neighboring
 * cards or adds layout space around the pill.
 */
function MagneticAction({
  href,
  onClick,
  ariaControls,
  children,
  className,
}: MagneticActionProps) {
  const fieldRef = useRef<HTMLSpanElement>(null);
  const controlRef = useRef<HTMLElement | null>(null);
  const inFieldRef = useRef(false);
  const hoveredRef = useRef(false);
  const pressedRef = useRef(false);
  const glowPlacedRef = useRef(false);
  const reduced = useReducedMotion();

  const radius = MAGNETIC.defaults.radius;
  const pull = MAGNETIC.defaults.pull;
  const scale = MAGNETIC.defaults.scale;
  const glowActive = MAGNETIC.defaults.glow && pull > 0;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const rawGlowOpacity = useMotionValue(0);
  const glowX = useMotionValue(-GLOW_HALF);
  const glowY = useMotionValue(-GLOW_HALF);

  const x = useSpring(rawX, SPRING);
  const y = useSpring(rawY, SPRING);
  const hoverScale = useSpring(rawScale, HOVER_SPRING);
  const glowOpacity = useSpring(rawGlowOpacity, GLOW_SPRING);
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
      const control = controlRef.current;
      if (!control) return;
      const rect = control.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const localWidth = control.offsetWidth || rect.width;
      const localHeight = control.offsetHeight || rect.height;
      glowX.set(((clientX - rect.left) / rect.width) * localWidth - GLOW_HALF);
      glowY.set(((clientY - rect.top) / rect.height) * localHeight - GLOW_HALF);
      glowPlacedRef.current = true;
    },
    [glowX, glowY],
  );

  const releasePull = useCallback(() => {
    inFieldRef.current = false;
    rawX.set(0);
    rawY.set(0);
    if (!hoveredRef.current) rawGlowOpacity.set(0);
  }, [rawGlowOpacity, rawX, rawY]);

  const resetField = useCallback(() => {
    hoveredRef.current = false;
    pressedRef.current = false;
    glowPlacedRef.current = false;
    releasePull();
    rawScale.set(1);
  }, [rawScale, releasePull]);

  const releasePress = useCallback(() => {
    if (!pressedRef.current) return;
    pressedRef.current = false;
    syncScale();
  }, [syncScale]);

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
  }, [
    glowActive,
    glowOpacity,
    hoverScale,
    rawGlowOpacity,
    rawScale,
    rawX,
    rawY,
    reduced,
    syncScale,
    x,
    y,
  ]);

  useEffect(() => {
    if (reduced) return;

    const handleWindowPointerMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const field = fieldRef.current;
      if (!field) return;
      const rect = field.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const offset = computeMagneticOffset(dx, dy, radius, pull);
      const inside = offset.ratio < 1;

      if (!inside) {
        if (inFieldRef.current) releasePull();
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
    };

    const handleWindowBlur = () => resetField();
    const handleScroll = () => releasePull();

    window.addEventListener("pointermove", handleWindowPointerMove, { passive: true });
    window.addEventListener("pointerup", releasePress);
    window.addEventListener("pointercancel", releasePress);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleWindowBlur);

    return () => {
      window.removeEventListener("pointermove", handleWindowPointerMove);
      window.removeEventListener("pointerup", releasePress);
      window.removeEventListener("pointercancel", releasePress);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("scroll", handleScroll);
      document.documentElement.removeEventListener("pointerleave", handleWindowBlur);
    };
  }, [
    glowActive,
    placeGlow,
    pull,
    radius,
    rawGlowOpacity,
    rawX,
    rawY,
    reduced,
    releasePress,
    releasePull,
    resetField,
  ]);

  const handlePointerEnter = useCallback(
    (event: PointerEvent<HTMLElement>) => {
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

  const handlePointerLeave = useCallback(() => {
    hoveredRef.current = false;
    pressedRef.current = false;
    syncScale();
    if (!inFieldRef.current) rawGlowOpacity.set(0);
  }, [rawGlowOpacity, syncScale]);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (reduced) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pressedRef.current = true;
      syncScale();
    },
    [reduced, syncScale],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (reduced || event.repeat) return;
      if (event.key !== "Enter" && (href || event.key !== " ")) return;
      pressedRef.current = true;
      syncScale();
    },
    [href, reduced, syncScale],
  );

  const handleKeyUp = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== "Enter" && (href || event.key !== " ")) return;
      releasePress();
    },
    [href, releasePress],
  );

  const setControl = useCallback((node: HTMLElement | null) => {
    controlRef.current = node;
  }, []);

  const handleClick = useCallback(() => {
    releasePull();
    onClick?.();
  }, [onClick, releasePull]);

  const actionClassName = `${styles.action} ${className ?? ""}`;
  const content = (
    <>
      {glowActive ? (
        <motion.span
          aria-hidden
          className={styles.glow}
          style={{
            width: MAGNETIC.glow.diameter,
            height: MAGNETIC.glow.diameter,
            x: glowX,
            y: glowY,
            opacity: glowOpacity,
          }}
        />
      ) : null}
      <motion.span
        className={styles.label}
        style={{ x: labelX, y: labelY }}
      >
        {children}
      </motion.span>
    </>
  );

  return (
    <span ref={fieldRef} className={styles.field}>
      <motion.span
        className={styles.mover}
        style={{ x, y, scale: hoverScale }}
      >
        {href ? (
          <Link
            ref={setControl}
            href={href}
            className={actionClassName}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onBlur={releasePress}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
          >
            {content}
          </Link>
        ) : (
          <button
            ref={setControl}
            type="button"
            className={actionClassName}
            aria-controls={ariaControls}
            onClick={handleClick}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onBlur={releasePress}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
          >
            {content}
          </button>
        )}
      </motion.span>
    </span>
  );
}

export function MagneticLink({ href, children, className }: MagneticLinkProps) {
  return (
    <MagneticAction href={href} className={className}>
      {children}
    </MagneticAction>
  );
}

export function MagneticButton({
  onClick,
  ariaControls,
  children,
  className,
}: MagneticButtonProps) {
  return (
    <MagneticAction
      onClick={onClick}
      ariaControls={ariaControls}
      className={className}
    >
      {children}
    </MagneticAction>
  );
}
