"use client";
import { center, fill, landscape } from "./interaction-tools";
import { ScrollScene } from "./ScrollScene";

export function ScrollFocus({
  zh,
  compact,
  blur,
  distance,
}: {
  zh: boolean;
  compact?: boolean;
  blur: number;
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
              style={{ ...center, height: 132, background: landscape(i + 3), color: "white" }}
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
          <div style={{ ...fill, ...center }}>
            {[0, 1, 2].map((i) => {
              const d = i - 2 * p;
              return (
                <span
                  key={i}
                  style={{
                    ...center,
                    gridArea: "1/1",
                    width: "86%",
                    height: "65%",
                    background: landscape(i + 3),
                    borderRadius: 16,
                    transform: "translateY(" + d * 110 + "%)",
                    filter: "blur(" + Math.min(1, Math.abs(d)) * blur + "px)",
                    fontSize: 24,
                    fontWeight: 700,
                    color: "white",
                  }}
                >
                  0{i + 1}
                </span>
              );
            })}
          </div>
        );
      }}
    </ScrollScene>
  );
}
