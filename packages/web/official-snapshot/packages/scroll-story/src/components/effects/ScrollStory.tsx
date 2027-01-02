"use client";
import { center, fill, clamp, landscape } from "./interaction-tools";
import { ScrollScene } from "./ScrollScene";

export function ScrollStory({
  zh,
  compact,
  fade,
  distance,
}: {
  zh: boolean;
  compact?: boolean;
  fade: number;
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
              style={{ ...center, height: 132, background: landscape(i), color: "white" }}
            >
              {(zh ? ["暮色", "湖畔", "日出"] : ["Dusk", "Lakeside", "Sunrise"])[i]}
            </div>
          ))}
        </div>
      }
    >
      {(progress, reduced) => {
        const p = reduced ? 1 : progress;
        const alpha = (at: number) => clamp(0.5 + ((p - at) * 100) / fade, 0, 1);
        const titles = zh ? ["暮色", "湖畔", "日出"] : ["Dusk", "Lakeside", "Sunrise"];
        return (
          <div style={fill}>
            {titles.map((name, i) => (
              <span
                key={name}
                style={{
                  ...fill,
                  ...center,
                  color: "white",
                  background: landscape(i),
                  opacity: i ? alpha(i * 0.5 - 0.25) : 1,
                  fontSize: 28,
                  fontWeight: 700,
                  textShadow: "0 2px 6px #222",
                }}
                aria-hidden={i !== Math.round(p * 2)}
              >
                {name}
              </span>
            ))}
          </div>
        );
      }}
    </ScrollScene>
  );
}
