"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, row, panel, landscape } from "./interaction-tools";

export function SkeletonToContent({
  zh,
  stagger,
  duration,
}: {
  zh: boolean;
  stagger: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "加载完成过渡" : "Skeleton to Content";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button
      type="button"
      {...toggle}
      style={{ ...panel, ...controlSurface, ...row, gap: 16, width: "100%", padding: 20 }}
    >
      {[0, 1].map((i) => (
        <span key={i} style={{ display: "grid", gap: 7, width: i ? "60%" : 56 }}>
          {(i ? [zh ? "林溪" : "Lin Chen", zh ? "摄影师" : "Photographer"] : [""]).map(
            (word, j) => (
              <span
                key={word}
                style={{
                  background: "light-dark(#e5e8ee, #414249)",
                  borderRadius: i ? 6 : 28,
                  width: j ? "78%" : "100%",
                  height: i ? 24 : 56,
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    ...center,
                    height: "100%",
                    background: i ? controlSurface.backgroundColor : landscape(1),
                    fontSize: j ? 13 : 16,
                    justifyItems: "start",
                    fontWeight: j ? 400 : 700,
                    opacity: +open,
                    transition: "opacity " + ms + "ms " + (ms ? (i + j) * stagger : 0) + "ms",
                  }}
                  aria-hidden={!open}
                >
                  {word}
                </span>
              </span>
            ),
          )}
        </span>
      ))}
    </button>
  );
}
