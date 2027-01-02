"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { play, row } from "./interaction-tools";
import { tray as box, editor as field, muted } from "./surface-parts";

export function HighlightSearch({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [q, set] = useState("");
  const label = zh ? "查找文字" : "Find text";
  const text = zh ? "湖面有光，窗边也有光。" : "Light on the lake. Light on glass.";
  const parts = q
    ? text.split(new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"))
    : [text];
  return (
    <div style={box}>
      <div style={{ ...row, width: "100%" }}>
        <input
          style={field}
          value={q}
          placeholder={label}
          aria-label={label}
          maxLength={40}
          onChange={(e) => set(e.target.value)}
        />
        <output style={{ minWidth: 26, textAlign: "center", color: muted, fontWeight: 700 }}>
          {(parts.length - 1) / 2}
        </output>
      </div>
      <div style={{ lineHeight: 1.8, fontSize: 15 }}>
        {parts.map((p, i) =>
          i % 2 ? (
            <mark
              key={i + q}
              ref={(el) => {
                if (el)
                  play(
                    el,
                    [
                      { transform: "translateY(" + lift + "px)", opacity: 0 },
                      { transform: "none", opacity: 1 },
                    ],
                    ms,
                  );
              }}
              style={{
                display: "inline-block",
                background: "#ffce61",
                borderRadius: 4,
                color: "#33250b",
              }}
            >
              {p}
            </mark>
          ) : (
            p
          ),
        )}
      </div>
    </div>
  );
}
