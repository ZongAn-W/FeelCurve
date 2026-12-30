"use client";
import { center, fill, landscape } from "./interaction-tools";
import { ScrollScene } from "./ScrollScene";

export function HorizontalScrollGallery({
  zh,
  compact,
  gap,
  distance,
}: {
  zh: boolean;
  compact?: boolean;
  gap: number;
  distance: number;
}) {
  return (
    <ScrollScene
      label={zh ? "滚动查看" : "Scroll to explore"}
      compact={compact}
      distance={distance}
      reducedContent={
        <div>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{ ...center, height: 132, background: landscape((i + 2) % 3), color: "white" }}
            >
              {"0" + (i + 1)}
            </div>
          ))}
        </div>
      }
    >
      {(progress, reduced) => {
        const p = reduced ? 1 : progress;
        return (
          <div
            style={{
              ...fill,
              display: "flex",
              gap,
              transform: "translateX(calc(" + -200 * p + "% - " + 2 * gap * p + "px))",
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  ...center,
                  flex: "0 0 100%",
                  background: landscape((i + 2) % 3),
                  color: "white",
                  fontSize: 32,
                  fontWeight: 700,
                }}
              >
                0{i + 1}
              </div>
            ))}
          </div>
        );
      }}
    </ScrollScene>
  );
}
