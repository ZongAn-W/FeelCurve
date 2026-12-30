"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { panel, row } from "./interaction-tools";
import { Key, box, colors } from "./control-parts";

export function AvatarGroup({
  zh,
  overlap,
  duration,
}: {
  zh: boolean;
  overlap: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const names = zh ? ["林", "乔", "沈", "李"] : ["Lin", "Jo", "Sam", "Lee"];
  return (
    <div style={box}>
      <div style={{ ...row, gap: 0, paddingTop: 12 }}>
        {names.map((v, i) => (
          <Key
            ref={(el) => {
              refs.current[i] = el;
            }}
            key={i}
            aria-pressed={n === i}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
              const next = (i + (e.key === "ArrowRight" ? 1 : 3)) % 4;
              set(next);
              refs.current[next]?.focus();
            }}
            onClick={() => set(i)}
            style={{
              width: 54,
              height: 54,
              borderRadius: "50%",
              background: colors[i],
              color: "white",
              border: "3px solid var(--demo-panel,#fff)",
              marginLeft: i ? -overlap : 0,
              zIndex: i === n ? 5 : i,
              transform: n === i ? "translateY(-10px)" : "none",
              transition: "transform " + ms + "ms",
            }}
          >
            {v}
          </Key>
        ))}
      </div>
      <output>
        {names[n]} ·{" "}
        {
          (zh ? ["设计", "编辑", "开发", "测试"] : ["Design", "Editing", "Engineering", "Testing"])[
            n
          ]
        }{" "}
        · {n % 2 ? (zh ? "离线" : "Offline") : zh ? "在线" : "Online"}
      </output>
    </div>
  );
}
