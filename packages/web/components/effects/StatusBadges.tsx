"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Choices, Reveal, box, colors } from "./control-parts";

export function StatusBadges({
  zh,
  size,
  duration,
}: {
  zh: boolean;
  size: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  return (
    <div style={box}>
      <Choices
        labels={zh ? ["草拟", "送审", "通过"] : ["Drafting", "Review", "Ready"]}
        value={n}
        change={set}
        ms={ms}
      />
      <div style={row}>
        <span
          style={{
            borderRadius: "50%",
            width: size,
            height: size,
            background: colors[n],
            transition: "background " + ms + "ms",
          }}
        />
        <Reveal key={n} ms={ms}>
          <output>
            {
              (zh
                ? ["补齐内容", "请复核", "可以发布"]
                : ["Complete the copy", "Review the changes", "Ready to publish"])[n]
            }
          </output>
        </Reveal>
      </div>
    </div>
  );
}
