"use client";
import { fill, row, panel, landscape } from "./interaction-tools";
import { ScrollScene } from "./ScrollScene";

export function CollapsingHeader({
  zh,
  compact,
  size,
  distance,
}: {
  zh: boolean;
  compact?: boolean;
  size: number;
  distance: number;
}) {
  return (
    <ScrollScene
      label={zh ? "滚动查看" : "Scroll to explore"}
      compact={compact}
      distance={distance}
      reducedContent={
        <div style={{ ...panel, padding: 14 }}>
          {zh ? "照片" : "Photos"}
          {Array.from({ length: 9 }, (_, i) => (
            <p key={i} style={{ padding: 10 }}>
              {(zh ? "相册 " : "Album ") + (i + 1)}
            </p>
          ))}
        </div>
      }
    >
      {(progress, reduced) => {
        const p = reduced ? 1 : progress;
        const t = Math.min(1, p * 2);
        return (
          <div style={{ ...panel, ...fill, padding: 14, overflow: "hidden" }}>
            <div style={{ transform: "translateY(" + (66 - p * 220) + "px)" }}>
              {Array.from({ length: 9 }, (_, i) => (
                <div key={i} style={{ ...row, justifyContent: "start", height: 44 }}>
                  <span
                    style={{ width: 32, height: 32, borderRadius: 8, background: landscape(i) }}
                  />
                  {(zh ? "相册 " : "Album ") + (i + 1)}
                </div>
              ))}
            </div>
            <div
              style={{
                ...panel,
                ...fill,
                borderRadius: 0,
                height: 80 - t * 36,
                fontSize: size + (16 - size) * t,
                paddingLeft: 14,
                ...row,
                justifyContent: "start",
                fontWeight: 700,
              }}
            >
              {zh ? "照片" : "Photos"}
            </div>
          </div>
        );
      }}
    </ScrollScene>
  );
}
