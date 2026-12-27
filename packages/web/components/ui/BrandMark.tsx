"use client";

import { useId } from "react";
import styles from "./BrandMark.module.css";

export type BrandMarkProps = {
  /** Pixel width and height of the square emblem. */
  size?: number;
  /** "indigo" for the primary site surface; "obsidian" for a dark surface. */
  tone?: "indigo" | "obsidian";
  /** Subtle spring micro-interaction on hover (respects prefers-reduced-motion). */
  interactive?: boolean;
  className?: string;
};

/**
 * FeelCurve primary brand mark:
 * Two concentric kinetic curve ribbons forming a sculpted "F" with a negative-
 * space "C" channel, anchored by a lime keyframe control node (#D8FF5D).
 */
export function BrandMark({
  size = 26,
  tone = "indigo",
  interactive = false,
  className,
}: BrandMarkProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `fc-bg-${uid}`;
  const sheenId = `fc-sheen-${uid}`;
  const wingId = `fc-wing-${uid}`;
  const isObsidian = tone === "obsidian";

  return (
    <span
      aria-hidden
      data-brand-mark=""
      className={[
        styles.mark,
        isObsidian ? styles.obsidian : "",
        interactive ? styles.interactive : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.svg}
      >
        <defs>
          {isObsidian ? (
            <>
              <linearGradient
                id={bgId}
                x1="2"
                y1="1"
                x2="30"
                y2="31"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#1E2338" />
                <stop offset="55%" stopColor="#11131E" />
                <stop offset="100%" stopColor="#090A10" />
              </linearGradient>
              <radialGradient
                id={sheenId}
                cx="0"
                cy="0"
                r="1"
                gradientUnits="userSpaceOnUse"
                gradientTransform="translate(16 4) rotate(90) scale(24)"
              >
                <stop offset="0%" stopColor="#D8FF5D" stopOpacity="0.24" />
                <stop offset="55%" stopColor="#5157FF" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#5157FF" stopOpacity="0" />
              </radialGradient>
            </>
          ) : (
            <>
              <linearGradient
                id={bgId}
                x1="2"
                y1="1.5"
                x2="30"
                y2="30.5"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#646AFF" />
                <stop offset="50%" stopColor="#4C52F4" />
                <stop offset="100%" stopColor="#2D30C4" />
              </linearGradient>
              <radialGradient
                id={sheenId}
                cx="0"
                cy="0"
                r="1"
                gradientUnits="userSpaceOnUse"
                gradientTransform="translate(10 3) rotate(52) scale(23)"
              >
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
              <linearGradient
                id={wingId}
                x1="14.5"
                y1="15"
                x2="23"
                y2="19.5"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#D7DDFF" stopOpacity="0.82" />
              </linearGradient>
            </>
          )}
        </defs>

        <rect width="32" height="32" rx="8.5" fill={`url(#${bgId})`} />
        <rect width="32" height="32" rx="8.5" fill={`url(#${sheenId})`} />
        <rect
          x="0.6"
          y="0.6"
          width="30.8"
          height="30.8"
          rx="7.9"
          stroke={isObsidian ? "#D8FF5D" : "#FFFFFF"}
          strokeOpacity={isObsidian ? 0.32 : 0.22}
          strokeWidth="1.2"
        />

        {/* Primary sculpted spring-curve ribbon */}
        <path
          d="M8.2 23.6C8.2 14.1 12.4 8.2 21.5 8.2H24L22.2 12.1H20.3C15.3 12.1 12.9 15.1 12.4 21.8L12.2 23.6H8.2Z"
          fill={isObsidian ? "#F4F4F6" : "#FFFFFF"}
        />

        {/* Parallel concentric echo wing */}
        <path
          className={styles.wing}
          d="M14.7 19.6C15.3 16.4 17.3 14.9 20.6 14.9H23L21.5 18.2H19.9C18.5 18.2 17.8 18.7 17.5 19.6H14.7Z"
          fill={isObsidian ? "#A1A7FF" : `url(#${wingId})`}
        />

        {/* Precision lime keyframe anchor */}
        <circle
          className={styles.dot}
          cx="22.8"
          cy="21.7"
          r="2.15"
          fill="#D8FF5D"
        />
      </svg>
    </span>
  );
}
