"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { center, landscape } from "./interaction-tools";
import { Key, box, tint } from "./control-parts";

export function EmptyLibrary({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [full, set] = useState(false);
  return (
    <div style={box}>
      <div
        style={{
          ...center,
          height: 82,
          width: 154,
          position: "relative",
          background: tint,
          borderRadius: 12,
        }}
      >
        {[0, 1].map((i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              width: 60,
              height: 62,
              borderRadius: 9,
              background: landscape(i + 4),
              transform: full
                ? "translateX(" +
                  (i ? 1 : -1) * (30 + travel / 2) +
                  "px) rotate(" +
                  (i ? 6 : -6) +
                  "deg)"
                : "scale(.3)",
              opacity: full ? 1 : 0,
              transition: "all " + ms + "ms",
            }}
          />
        ))}
        <output style={{ opacity: full ? 0 : 1, transition: "opacity " + ms + "ms" }}>
          {full ? 2 : zh ? "暂无档案" : "No files"}
        </output>
      </div>
      <Key onClick={() => set(!full)}>
        {full ? (zh ? "清空 2 项" : "Clear 2 files") : zh ? "载入示例" : "Load samples"}
      </Key>
    </div>
  );
}
