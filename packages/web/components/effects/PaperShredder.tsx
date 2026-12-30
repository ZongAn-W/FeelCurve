"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, center, accent } from "./interaction-tools";
import { Key, stack } from "./control-parts";

export function PaperShredder({
  zh,
  strips,
  duration,
}: {
  zh: boolean;
  strips: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [gone, set] = useState(false);
  return (
    <div style={stack}>
      <div style={{ position: "relative", width: 132, height: 116, overflow: "hidden" }}>
        <div style={{ height: 68, overflow: "hidden", ...center }}>
          <div
            style={{
              width: 80,
              height: 64,
              background: "repeating-linear-gradient(#dce3ff 0 8px,#8299cf 8px 10px)",
              border: "10px solid #dce3ff",
              borderRadius: 4,
              transform: gone ? "translateY(72px)" : "none",
              transition: "transform " + ms + "ms",
            }}
          />
        </div>
        <div style={{ height: 10, borderRadius: 10, background: accent }} />
        <div style={{ ...row, gap: 2 }}>
          {Array.from({ length: strips }, (_, i) => (
            <span
              key={i}
              style={{
                background: "#a1b6e9",
                width: 80 / strips,
                height: 32,
                transform: gone ? "translateY(50px) rotate(" + i * 5 + "deg)" : "scaleY(0)",
                transformOrigin: "top",
                transition: gone
                  ? "transform " + ms + "ms " + (i * ms) / strips / 2 + "ms"
                  : "none",
              }}
            />
          ))}
        </div>
      </div>
      <Key onClick={() => set(!gone)}>
        {gone ? (zh ? "复位" : "Reset") : zh ? "删除" : "Delete"}
      </Key>
    </div>
  );
}
