"use client";
import { panel, accent } from "./interaction-tools";
import { ScrollScene } from "./ScrollScene";

export function ScrollPathDrawing({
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
        const path = "M14 124 C42 8 110 6 103 80 S48 128 111 107 S170 6 226 29";
        return (
          <svg
            viewBox="0 0 240 150"
            width="100%"
            height="100%"
            style={panel}
            fill="none"
            strokeWidth={width}
            strokeLinecap="round"
          >
            <path d={path} stroke="currentColor" opacity=".15" />
            <path
              d={path}
              stroke={accent}
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - p}
            />
          </svg>
        );
      }}
    </ScrollScene>
  );
}
