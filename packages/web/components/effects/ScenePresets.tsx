"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Key, Choices, box } from "./control-parts";

export function ScenePresets({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0),
    [flags, edit] = useState([true, true]);
  return (
    <div style={box}>
      <Choices
        labels={zh ? ["早晨", "夜间"] : ["Morning", "Night"]}
        ms={ms}
        value={n}
        change={(i) => {
          set(i);
          edit([!i, !i]);
        }}
      />
      <div style={row}>
        {flags.map((on, i) => (
          <Key
            key={i}
            aria-pressed={on}
            onClick={() => {
              set(-1);
              edit(flags.map((b, j) => (j === i ? !b : b)));
            }}
          >
            {(zh ? ["灯", "风扇"] : ["Lamp", "Fan"])[i]}
            <span
              style={{ width: travel + 16, height: 16, background: "#9898a580", borderRadius: 10 }}
            >
              <span
                style={{
                  display: "block",
                  background: on ? "#a3ffe2" : "#656777",
                  width: 16,
                  height: 16,
                  borderRadius: 9,
                  transform: "translateX(" + (on ? travel : 0) + "px)",
                  transition: "transform " + ms + "ms",
                }}
              />
            </span>
          </Key>
        ))}
      </div>
      <output>
        {(zh ? ["早晨", "夜间", "自定义"] : ["Morning", "Night", "Custom"])[n < 0 ? 2 : n]}
      </output>
    </div>
  );
}
