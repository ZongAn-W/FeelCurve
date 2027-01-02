"use client";
import { center, fill, accent } from "./interaction-tools";
import { ScrollScene } from "./ScrollScene";

export function ReadingProgressRing({
  zh,
  compact,
  width,
  distance,
}: {
  zh: boolean;
  compact?: boolean;
  width: number;
  distance: number;
}) {
  return (
    <ScrollScene
      label={zh ? "滚动查看" : "Scroll to explore"}
      compact={compact}
      distance={distance}
    >
      {(progress, reduced) => {
        const p = reduced ? 1 : progress;
        const circumference = 2 * Math.PI * 54;
        return (
          <div style={{ ...fill, ...center }}>
            <svg width="148" height="148" viewBox="0 0 148 148" fill="none" strokeWidth={width}>
              <circle cx="74" cy="74" r="54" stroke="currentColor" opacity=".13" />
              <circle
                cx="74"
                cy="74"
                r="54"
                transform="rotate(-90 74 74)"
                stroke={accent}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - p)}
              />
            </svg>
            <span
              style={{
                ...fill,
                ...center,
                fontSize: 24,
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {Math.round(p * 100)}%
            </span>
          </div>
        );
      }}
    </ScrollScene>
  );
}
