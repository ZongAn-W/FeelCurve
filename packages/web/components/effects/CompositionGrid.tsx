"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, landscape } from "./interaction-tools";
import { Key, stack } from "./control-parts";

export function CompositionGrid({
  zh,
  thickness,
  duration,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [square, ratio] = useState(false),
    [golden, set] = useState(false);
  const pct = golden ? 38.2 : 100 / 3;
  return (
    <div style={stack}>
      <div
        style={{
          position: "relative",
          height: 110,
          width: square ? 110 : 196,
          background: landscape(3),
          borderRadius: 12,
          overflow: "hidden",
          transition: "width " + ms + "ms",
        }}
      >
        {[pct, 100 - pct].map((p, i) => (
          <div key={i}>
            <span
              style={{
                position: "absolute",
                height: "100%",
                width: thickness,
                top: 0,
                left: p + "%",
                background: "#ffffffcc",
                transition: "left " + ms + "ms",
              }}
            />
            <span
              style={{
                position: "absolute",
                width: "100%",
                height: thickness,
                left: 0,
                top: p + "%",
                background: "#ffffffcc",
                transition: "top " + ms + "ms",
              }}
            />
          </div>
        ))}
      </div>
      <div style={row}>
        <Key onClick={() => ratio(!square)}>{square ? "1:1" : "16:9"}</Key>
        <Key onClick={() => set(!golden)}>
          {golden ? (zh ? "黄金分割" : "Golden ratio") : zh ? "三分法" : "Thirds"}
        </Key>
      </div>
    </div>
  );
}
