"use client";

import { useReducedMotion } from "../../lib/use-reduced-motion";
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { GLASS as G } from "../../content/effects/liquid-glass-button/constants";

export type LiquidGlassButtonProps = {
  /** label on the first line */
  title?: string;
  /** secondary line under the title */
  subtitle?: string;
  /** backdrop blur in px */
  blur?: number;
  /** white tint alpha, 0–1 */
  tint?: number;
  /** 0–1, lowers the release damping for a bigger jelly overshoot */
  bounce?: number;
  /** pointer-following specular sheen */
  highlight?: boolean;
  /** optional custom message icon */
  icon?: ReactNode;
  onClick?: () => void;
  className?: string;
};

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

export function LiquidGlassButton({
  title = "查看消息",
  subtitle = "3 条新消息",
  blur = G.defaults.blur,
  tint = G.defaults.tint,
  bounce = G.defaults.bounce,
  highlight = G.defaults.highlight,
  icon,
  onClick,
  className,
}: LiquidGlassButtonProps) {
  const reduced = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pressedRef = useRef(false);
  const animationRef = useRef<ReturnType<typeof animate> | null>(null);

  const press = useMotionValue(0);
  const hover = useSpring(0, {
    stiffness: G.spring.hoverStiffness,
    damping: G.spring.hoverDamping,
    mass: G.spring.mass,
  });

  const safeBounce = clamp01(bounce);
  const releaseDamping =
    G.spring.releaseDampingBase - safeBounce * G.spring.releaseDampingBounce;

  const scaleX = useTransform([press, hover], ([p, h]: number[]) =>
    reduced ? 1 : (1 + p * G.squash.x) * (1 + h * (G.hover.scale - 1)),
  );
  const scaleY = useTransform([press, hover], ([p, h]: number[]) =>
    reduced ? 1 : (1 - p * G.squash.y) * (1 + h * (G.hover.scale - 1)),
  );
  const lift = useTransform(hover, (h) => (reduced ? 0 : h * -G.hover.lift));
  const sheenOpacity = useTransform(() =>
    highlight && !reduced ? clamp01(Math.max(hover.get(), press.get())) * G.sheen.opacity : 0,
  );
  const arrowX = useTransform(hover, (h) =>
    reduced ? 0 : h * G.hover.arrowShift,
  );
  const arrowOpacity = useTransform(hover, (h) =>
    reduced ? 1 : 0.78 + h * 0.22,
  );

  useEffect(() => {
    return () => {
      animationRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!reduced) return;
    animationRef.current?.stop();
    pressedRef.current = false;
    press.jump(0);
    hover.jump(0);
  }, [reduced, press, hover]);

  const startPress = () => {
    if (pressedRef.current) return;
    pressedRef.current = true;
    if (reduced) return;
    animationRef.current?.stop();
    animationRef.current = animate(press, 1, {
      type: "spring",
      stiffness: G.spring.pressStiffness,
      damping: G.spring.pressDamping,
      mass: G.spring.mass,
    });
  };

  const releasePress = () => {
    if (!pressedRef.current) return;
    pressedRef.current = false;
    if (reduced) {
      press.set(0);
      return;
    }
    animationRef.current?.stop();
    animationRef.current = animate(press, 0, {
      type: "spring",
      stiffness: G.spring.releaseStiffness,
      damping: releaseDamping,
      mass: G.spring.mass,
    });
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    placeSheenAt(event.clientX, event.clientY);
    startPress();
  };

  const placeSheenAt = (clientX: number, clientY: number) => {
    if (reduced || !highlight) return;
    const node = buttonRef.current;
    const rect = node?.getBoundingClientRect();
    if (!node || !rect?.width || !rect.height) return;
    const x = clamp01((clientX - rect.left) / rect.width) * 100;
    const y = clamp01((clientY - rect.top) / rect.height) * 100;
    node.style.setProperty("--mx", `${x}%`);
    node.style.setProperty("--my", `${y}%`);
  };

  const centerSheen = () => {
    if (reduced || !highlight) return;
    const node = buttonRef.current;
    if (!node) return;
    node.style.setProperty("--mx", "50%");
    node.style.setProperty("--my", "50%");
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    placeSheenAt(event.clientX, event.clientY);
  };

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (reduced) return;
    placeSheenAt(event.clientX, event.clientY);
    if (event.pointerType === "touch") return;
    hover.set(1);
  };

  const handlePointerLeave = () => {
    releasePress();
    hover.set(0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    if (event.repeat) {
      event.preventDefault();
      return;
    }
    centerSheen();
    startPress();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    releasePress();
  };

  const faceBackground = `linear-gradient(155deg, rgba(255,255,255,${tint}) 0%, rgba(255,255,255,${tint * 0.45}) 52%, rgba(255,255,255,${tint * 0.75}) 100%), linear-gradient(180deg, rgba(12,18,38,0.22) 0%, rgba(12,18,38,0.34) 100%)`;
  const backdrop = `blur(${blur}px) saturate(${G.backdrop.saturate}) brightness(${G.backdrop.brightness})`;

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      data-demo="liquid-glass-button"
      aria-label={`${title} — ${subtitle}`}
      onClick={onClick}
      onPointerDown={handlePointerDown}
      onPointerUp={releasePress}
      onPointerCancel={() => {
        releasePress();
        hover.set(0);
      }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={() => {
        releasePress();
        hover.set(0);
      }}
      className={[
        "group relative inline-flex cursor-pointer select-none items-center justify-center text-left",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-[4px] focus-visible:outline-white",
        className ?? "",
      ].join(" ")}
      style={{
        width: G.button.width,
        maxWidth: "100%",
        height: G.button.height,
        borderRadius: G.button.radius,
        background: "transparent",
        border: 0,
        padding: 0,
        isolation: "isolate",
        scaleX,
        scaleY,
        y: lift,
        transformOrigin: "50% 70%",
        touchAction: "manipulation",
      }}
    >
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          width: "100%",
          borderRadius: "inherit",
          overflow: "hidden",
          border: `${G.rim.width}px solid ${G.rim.color}`,
          background: faceBackground,
          padding: `0 ${G.button.paddingX}px`,
          backdropFilter: backdrop,
          WebkitBackdropFilter: backdrop,
          boxShadow:
            `inset 0 1px 0 ${G.rim.highlight}, inset 0 -1px 0 rgba(255,255,255,0.16), inset 0 0 22px rgba(255,255,255,0.06), 0 14px 28px -10px rgba(3,7,18,0.45), 0 3px 8px -2px rgba(3,7,18,0.2)`,
        }}
      >
        {/* Fixed top gloss and a soft diagonal reflection. */}
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.06) 38%, rgba(255,255,255,0) 62%), linear-gradient(112deg, rgba(255,255,255,0) 26%, rgba(255,255,255,0.14) 39%, rgba(255,255,255,0) 51%)",
            opacity: 0.75,
            pointerEvents: "none",
          }}
        />

        {/* Pointer specular */}
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(${G.sheen.size}px circle at var(--mx, 50%) var(--my, 0%), ${G.sheen.color}, transparent 62%)`,
            mixBlendMode: "screen",
            opacity: sheenOpacity,
            pointerEvents: "none",
          }}
        />

        {/* Same pointer coordinate also raises the rim and keeps a dark
            contrast well under the label so the glare never washes it out. */}
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            padding: 1,
            background:
              "radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.92), rgba(255,255,255,0) 68%)",
            WebkitMask:
              "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            opacity: sheenOpacity,
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            background:
              "radial-gradient(150px circle at var(--mx, 50%) var(--my, 50%), rgba(8,14,32,0.42), rgba(8,14,32,0) 72%)",
            mixBlendMode: "multiply",
            opacity: sheenOpacity,
            pointerEvents: "none",
            zIndex: 2,
          }}
        />

        <span
          className="relative z-10 flex w-full items-center"
          style={{ gap: 12 }}
        >
          <span
            className="relative grid shrink-0 place-items-center"
            style={{
              width: G.icon.size,
              height: G.icon.size,
              borderRadius: G.icon.radius,
              border: "1px solid rgba(255, 255, 255, 0.34)",
              background:
                "linear-gradient(160deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.10) 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.62), inset 0 -1px 0 rgba(255,255,255,0.12), 0 4px 10px -4px rgba(4,8,20,0.25)",
            }}
          >
            {icon ?? <MessageGlyph size={G.icon.glyph} />}
          </span>

          <span className="min-w-0 flex-1">
            <span
              className="block truncate"
              style={{
                fontSize: G.label.size,
                fontWeight: G.label.weight,
                lineHeight: G.label.lineHeight,
                letterSpacing: G.label.tracking,
                color: "#FFFFFF",
                textShadow: "0 1px 2px rgba(6, 10, 22, 0.32)",
              }}
            >
              {title}
            </span>
            <span
              className="block truncate"
              style={{
                marginTop: 1,
                fontSize: G.label.subSize,
                fontWeight: G.label.subWeight,
                letterSpacing: "0.005em",
                lineHeight: 1.3,
                color: G.label.subColor,
                textShadow: "0 1px 2px rgba(6, 10, 22, 0.26)",
              }}
            >
              {subtitle}
            </span>
          </span>

          <motion.span
            aria-hidden
            className="grid shrink-0 place-items-center"
            style={{
              width: G.arrow.size,
              height: G.arrow.size,
              borderRadius: G.arrow.radius,
              background: "rgba(255, 255, 255, 0.14)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.4), inset 0 0 0 1px rgba(255,255,255,0.12)",
              x: arrowX,
              opacity: arrowOpacity,
            }}
          >
            <svg
              width={G.arrow.glyph}
              height={G.arrow.glyph}
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="m6 3.5 4.5 4.5L6 12.5"
                stroke="rgba(255,255,255,0.95)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.span>
        </span>
      </motion.span>
    </motion.button>
  );
}

export function MessageGlyph({ size = 22 }: { size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ opacity: 0.94 }}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.6 4.75H19.4A2.85 2.85 0 0 1 22.25 7.6V14.8A2.85 2.85 0 0 1 19.4 17.65H11.1L6.95 20.85C6.45 21.22 5.75 20.87 5.75 20.25V17.65H4.6A2.85 2.85 0 0 1 1.75 14.8V7.6A2.85 2.85 0 0 1 4.6 4.75Z"
        fill="rgba(255,255,255,0.96)"
      />
      <circle cx="8.3" cy="11.2" r="1.15" fill="rgba(24,32,58,0.42)" />
      <circle cx="12" cy="11.2" r="1.15" fill="rgba(24,32,58,0.42)" />
      <circle cx="15.7" cy="11.2" r="1.15" fill="rgba(24,32,58,0.42)" />
    </svg>
  );
}
