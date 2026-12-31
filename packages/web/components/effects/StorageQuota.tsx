"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Choices, box, colors } from "./control-parts";

export function StorageQuota({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0),
    labels = zh ? ["图片", "文稿", "可用"] : ["Photos", "Docs", "Free"],
    data = [45, 25, 30];
  return (
    <div style={box}>
      <output>
        {labels[n]} · {data[n]}GB / 100GB
      </output>
      <div style={{ ...row, gap: 3, width: "95%", marginTop: 18 }}>
        {data.map((v, i) => (
          <span
            key={i}
            style={{
              background: colors[i],
              height: 30,
              width: v + "%",
              borderRadius: 7,
              transform: n === i ? "translateY(-" + lift + "px)" : "none",
              transition: "transform " + ms + "ms",
            }}
          />
        ))}
      </div>
      <Choices labels={labels} value={n} change={set} ms={ms} />
    </div>
  );
}
