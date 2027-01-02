"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, row, panel, accent, spring } from "./interaction-tools";

export function RaisedTabBar({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [active, setActive] = useState(0);
  return (
    <div style={{ ...panel, ...controlSurface, ...row, gap: 0, width: "96%", height: 62, marginTop: 26 }}>
      <span
        style={{
          ...center,
          position: "absolute",
          left: 0,
          width: "33.333%",
          transform: "translate(" + active * 100 + "%,-" + lift + "px)",
          transition: "transform " + ms + "ms " + spring,
        }}
      >
        <span style={{ width: 50, height: 50, borderRadius: 25, background: accent }} />
      </span>
      {(zh ? ["首页", "收藏", "设置"] : ["Home", "Saved", "Settings"]).map((name, i) => (
        <button
          type="button"
          aria-pressed={i === active}
          aria-label={name}
          key={name}
          onClick={() => setActive(i)}
          style={{ position: "relative", width: "33.333%", height: "100%", fontSize: 24, borderRadius: 14 }}
        >
          <span
            style={{
              display: "block",
              color: i === active ? "white" : "inherit",
              transform: "translateY(" + (active === i ? -lift : 0) + "px)",
              transition: "transform " + ms + "ms " + spring,
            }}
          >
            {["⌂", "★", "⚙"][i]}
          </span>
        </button>
      ))}
    </div>
  );
}
