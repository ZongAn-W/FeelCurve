"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { clamp, row, center, accent } from "./interaction-tools";
import { Key, box, field, tint } from "./control-parts";

export function PageJump({ zh, size, duration }: { zh: boolean; size: number; duration: number }) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(1),
    [q, edit] = useState("");
  const label = zh ? "页码" : "Page";
  return (
    <div style={box}>
      <div style={row}>
        <Key aria-label={zh ? "上一页" : "Previous"} disabled={n === 1} onClick={() => set(n - 1)}>
          ‹
        </Key>
        <output style={{ width: 66, textAlign: "center" }}>{n} / 12</output>
        <Key aria-label={zh ? "下一页" : "Next"} disabled={n === 12} onClick={() => set(n + 1)}>
          ›
        </Key>
      </div>
      <div
        style={{ position: "relative", height: 4, background: tint, width: "86%", marginBlock: 10 }}
      >
        <div
          style={{
            position: "absolute",
            top: 2,
            left: ((n - 1) / 11) * 100 + "%",
            transform: "translate(-50%,-50%)",
            width: size,
            height: size,
            background: accent,
            borderRadius: "50%",
            transition: "left " + ms + "ms",
          }}
        />
      </div>
      <form
        style={row}
        onSubmit={(e) => {
          e.preventDefault();
          if (q) {
            set(clamp(Math.trunc(+q), 1, 12));
            edit("");
          }
        }}
      >
        <input
          type="number"
          step="any"
          style={{ ...field, width: 92 }}
          placeholder={label}
          aria-label={label}
          value={q}
          onChange={(e) => edit(e.target.value)}
        />
        <Key type="submit">{zh ? "跳转" : "Go"}</Key>
      </form>
    </div>
  );
}
