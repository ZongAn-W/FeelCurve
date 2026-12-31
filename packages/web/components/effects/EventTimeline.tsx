"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, accent } from "./interaction-tools";
import { Key, Reveal, box, tint } from "./control-parts";

export function EventTimeline({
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
      <div style={{ ...row, position: "relative", gap: 24 }}>
        <span
          style={{
            position: "absolute",
            top: 20,
            left: 24,
            right: 24,
            height: 3,
            background: tint,
          }}
        >
          <span
            style={{
              display: "block",
              height: 3,
              width: n * 50 + "%",
              background: accent,
              transition: "width " + ms + "ms",
            }}
          />
        </span>
        {["08:00", "12:00", "17:00"].map((v, i) => (
          <Key
            key={i}
            onClick={() => set(i)}
            aria-pressed={i === n}
            style={{
              background: "transparent",
              color: "inherit",
              width: 48,
              padding: 0,
              height: 68,
            }}
          >
            <span
              style={{
                width: size,
                height: size,
                borderRadius: "50%",
                background: i <= n ? accent : "#9298ad",
                transition: "background " + ms + "ms",
              }}
            />
            {v}
          </Key>
        ))}
      </div>
      <Reveal key={n} ms={ms}>
        <output>
          {(zh ? ["已揽收", "运输中", "已送达"] : ["Picked up", "In transit", "Delivered"])[n]}
        </output>
      </Reveal>
    </div>
  );
}
