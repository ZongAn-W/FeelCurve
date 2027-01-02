"use client";

import { useReducedMotion } from "../../lib/use-reduced-motion";
import {
  motion,
  useMotionTemplate,
  useSpring,
} from "motion/react";
import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { SPOTLIGHT as CARD } from "../../content/effects/spotlight-card/constants";

export type SpotlightCardProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  footer?: ReactNode;
  /** radius of the spotlight, in px */
  spotlightSize?: number;
  /** alpha of the spotlight color, 0–1 */
  intensity?: number;
  /** max tilt toward the pointer, in degrees */
  tilt?: number;
  /** hover scale, e.g. 1.02 */
  scale?: number;
  /** how far the content floats toward the viewer, in px (0–6) */
  contentDepth?: number;
  /** paint the 1px border with the spotlight gradient too */
  borderHighlight?: boolean;
  className?: string;
};

const clampPct = (value: number) => Math.min(Math.max(value, 0), 100);

/** Convert a pointer position into clamped 0–100% coordinates of a rectangle. */
export function spotlightPosition(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { x: number; y: number } | null {
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: clampPct(((clientX - rect.left) / rect.width) * 100),
    y: clampPct(((clientY - rect.top) / rect.height) * 100),
  };
}

export function SpotlightCard({
  eyebrow,
  title,
  description,
  footer,
  spotlightSize = CARD.defaults.size,
  intensity = CARD.defaults.intensity,
  tilt = CARD.defaults.tilt,
  scale = CARD.defaults.scale,
  contentDepth = CARD.defaults.contentDepth,
  borderHighlight = CARD.defaults.borderHighlight,
  className,
}: SpotlightCardProps) {
  // The outer layer never transforms, so pointer math always uses the true,
  // untransformed box even while the inner card tilts or scales.
  const hostRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const reduced = useReducedMotion();

  const mx = useSpring(50, CARD.glowSpring);
  const my = useSpring(50, CARD.glowSpring);
  const glowOpacity = useSpring(0, CARD.glowSpring);
  const rotateX = useSpring(0, CARD.spring);
  const rotateY = useSpring(0, CARD.spring);
  const cardScale = useSpring(1, CARD.spring);

  const glowColor = `rgba(var(--demo-spot-rgb, ${CARD.spotlightRgb}), ${intensity})`;
  const glowBackground = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${mx}% ${my}%, ${glowColor}, transparent 65%)`;
  const borderBackground = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${mx}% ${my}%, var(--demo-green-line, ${CARD.borderGlow}), transparent 70%)`;

  useEffect(() => {
    if (reduced) {
      // Reduced motion keeps a static, centered glow and no tilt / scale.
      mx.jump(50);
      my.jump(50);
      glowOpacity.jump(1);
      rotateX.jump(0);
      rotateY.jump(0);
      cardScale.jump(1);
      return;
    }
    rotateX.jump(0);
    rotateY.jump(0);
    cardScale.jump(1);
    glowOpacity.jump(hoveredRef.current ? 1 : 0);
  }, [cardScale, glowOpacity, mx, my, reduced, rotateX, rotateY]);

  function track(event: ReactPointerEvent<HTMLDivElement>, immediate = false) {
    if (reduced) return;
    const rect = hostRef.current?.getBoundingClientRect();
    if (!rect) return;
    const point = spotlightPosition(event.clientX, event.clientY, rect);
    if (!point) return;
    if (immediate) {
      mx.jump(point.x);
      my.jump(point.y);
    } else {
      mx.set(point.x);
      my.set(point.y);
    }
    if (event.pointerType !== "touch") {
      rotateY.set(((point.x - 50) / 50) * tilt);
      rotateX.set(((50 - point.y) / 50) * tilt);
    }
  }

  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    hoveredRef.current = true;
    if (reduced) return;
    glowOpacity.set(1);
    track(event, true);
    if (event.pointerType !== "touch") cardScale.set(scale);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    hoveredRef.current = true;
    if (reduced) return;
    // Position on the very first press frame, before any movement arrives.
    track(event, true);
    if (event.pointerType === "touch") {
      glowOpacity.jump(1);
      rotateX.jump(0);
      rotateY.jump(0);
      cardScale.jump(1);
    } else {
      glowOpacity.set(1);
      cardScale.set(scale);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    track(event);
  };

  const reset = () => {
    hoveredRef.current = false;
    if (reduced) return;
    rotateX.set(0);
    rotateY.set(0);
    cardScale.set(1);
    glowOpacity.set(0);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    // Touch has no hover-out after lifting; clear the glow without affecting a
    // mouse pointer that is still resting on the card.
    if (event.pointerType === "touch") reset();
  };

  return (
    <div
      ref={hostRef}
      data-demo="spotlight-card"
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={reset}
      onPointerCancel={reset}
      style={{
        width: "100%",
        maxWidth: CARD.card.maxWidth,
        height: CARD.card.height,
      }}
    >
      <motion.div
        className={[
          "relative flex h-full w-full flex-col justify-between border",
          "will-change-transform select-none",
          className ?? "",
        ].join(" ")}
        style={{
          rotateX,
          rotateY,
          scale: cardScale,
          transformPerspective: CARD.card.perspective,
          transformStyle: "preserve-3d",
          background: `var(--demo-panel, ${CARD.card.bg})`,
          borderColor: `var(--demo-border, ${CARD.card.border})`,
          borderRadius: CARD.card.radius,
          padding: CARD.card.padding,
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ borderRadius: CARD.card.radius }}
        >
          <motion.div
            data-spotlight-glow
            className="pointer-events-none absolute inset-0"
            style={{ background: glowBackground, opacity: glowOpacity }}
          />
          {borderHighlight ? (
            <motion.div
              data-spotlight-border
              className="pointer-events-none absolute inset-0"
              style={{
                padding: 1,
                borderRadius: CARD.card.radius,
                background: borderBackground,
                opacity: glowOpacity,
                WebkitMask:
                  "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            />
          ) : null}
        </div>

        <div
          className="relative z-10 flex h-full flex-col justify-between"
          style={{ transform: `translateZ(${contentDepth}px)`, transformStyle: "preserve-3d" }}
        >
          {eyebrow && (
            <div className="relative z-10 flex items-center justify-between">
              <span
                className="font-mono uppercase"
                style={{
                  fontSize: CARD.content.eyebrowSize,
                  letterSpacing: CARD.content.eyebrowTracking,
                  color: `var(--demo-green, ${CARD.content.eyebrowColor})`,
                }}
              >
                {eyebrow}
              </span>
              <span className="flex gap-1.5" aria-hidden>
                <span className="h-1 w-1 rounded-full bg-white/20" />
                <span className="h-1 w-1 rounded-full bg-white/20" />
                <span className="h-1 w-1 rounded-full bg-white/20" />
              </span>
            </div>
          )}

          <div className="relative z-10 my-auto">
            <h3
              style={{
                fontSize: CARD.content.titleSize,
                fontWeight: CARD.content.titleWeight,
                lineHeight: CARD.content.titleLineHeight,
                letterSpacing: "-0.02em",
                color: `var(--demo-text, ${CARD.card.fg})`,
              }}
            >
              {title}
            </h3>
            {description && (
              <p
                className="mt-2.5"
                style={{
                  fontSize: CARD.content.descriptionSize,
                  lineHeight: CARD.content.descriptionLineHeight,
                  maxWidth: `${CARD.content.descriptionMaxCh}ch`,
                  color: `var(--demo-muted, ${CARD.card.muted})`,
                }}
              >
                {description}
              </p>
            )}
          </div>

          {footer && (
            <div className="relative z-10 flex items-center justify-between">
              {footer}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
