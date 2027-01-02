"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { panel, row } from "./interaction-tools";
import { Key, Reveal, stack } from "./control-parts";

export function MultiSelectMenu({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [open, show] = useState(false),
    [items, set] = useState([false, false, false]);
  const trig = useRef<HTMLButtonElement>(null);
  return (
    <div
      style={stack}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          show(false);
          trig.current?.focus();
        }
      }}
    >
      <Key ref={trig} aria-expanded={open} onClick={() => show(!open)}>
        {zh ? "材质" : "Materials"} · {items.filter(Boolean).length} {open ? "▴" : "▾"}
      </Key>
      {open && (
        <Reveal ms={ms} distance={lift}>
          <div style={{ ...panel, ...stack, padding: 8, justifyItems: "start" }}>
            {(zh ? ["胡桃木", "陶土", "玻璃"] : ["Walnut", "Clay", "Glass"]).map((v, i) => (
              <label key={i} style={row}>
                <input
                  type="checkbox"
                  checked={items[i]}
                  onChange={() => set(items.map((b, j) => (i === j ? !b : b)))}
                />
                {v}
              </label>
            ))}
          </div>
        </Reveal>
      )}
    </div>
  );
}
