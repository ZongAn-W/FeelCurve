"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { panel, row, center } from "./interaction-tools";
import { Key, Reveal, colors } from "./control-parts";

export function CapsuleDispenser({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  return (
    <div
      style={{
        ...panel,
        ...center,
        width: 130,
        height: 168,
        background: "linear-gradient(155deg,#fba843,#ec5347)",
        overflow: "hidden",
      }}
    >
      <div style={{ ...row, gap: 0 }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 30,
              height: 30,
              background: "linear-gradient(" + i * 30 + "deg," + colors[i] + " 50%,#fff1bc 51%)",
              borderRadius: "50%",
            }}
          />
        ))}
      </div>
      <Key
        aria-label={zh ? "转动手柄" : "Turn handle"}
        onClick={() => set(n + 1)}
        style={{
          borderRadius: "50%",
          width: 58,
          height: 58,
          transform: "rotate(" + n * 360 + "deg)",
          transition: "transform " + ms + "ms",
        }}
      >
        <b style={{ width: 40, height: 12, background: "#e79436", borderRadius: 8 }} />
      </Key>
      <div
        style={{
          ...row,
          width: 108,
          height: 50,
          borderRadius: 15,
          background: "#401c48",
          color: "white",
        }}
      >
        {n > 0 && (
          <Reveal key={n} ms={ms} distance={-travel}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "linear-gradient(40deg," + colors[(n - 1) % 3] + " 50%,#fff1bc 51%)",
              }}
            />
          </Reveal>
        )}
        <output>× {n}</output>
      </div>
    </div>
  );
}
