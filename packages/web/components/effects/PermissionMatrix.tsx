"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Key, box } from "./control-parts";

export function PermissionMatrix({
  zh,
  size,
  duration,
}: {
  zh: boolean;
  size: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [flags, set] = useState([false, false, false, false]);
  const cols = zh ? ["查看", "编辑"] : ["View", "Edit"],
    roles = zh ? ["访客", "成员"] : ["Guest", "Member"];
  return (
    <div style={{ ...box, gridTemplateColumns: "repeat(3,1fr)", gap: 4 }}>
      <output>{flags.filter(Boolean).length} / 4</output>
      {cols.map((v, i) => (
        <Key
          key={i}
          aria-pressed={flags[i] && flags[i + 2]}
          onClick={() => set(flags.map((b, j) => (i === j % 2 ? !(flags[i] && flags[i + 2]) : b)))}
        >
          {v}
        </Key>
      ))}
      {roles.map((r, i) => (
        <div key={i} style={{ display: "contents" }}>
          <span>{r}</span>
          {cols.map((c, j) => {
            const k = i * 2 + j;
            return (
              <Key
                key={j}
                aria-label={r + " " + c}
                aria-pressed={flags[k]}
                onClick={() => set(flags.map((b, k2) => (k === k2 ? !b : b)))}
              >
                <span
                  style={{
                    fontSize: size,
                    transform: flags[k] ? "scale(1)" : "scale(.65)",
                    transition: "transform " + ms + "ms",
                  }}
                >
                  {flags[k] ? "✓" : "○"}
                </span>
              </Key>
            );
          })}
        </div>
      ))}
    </div>
  );
}
