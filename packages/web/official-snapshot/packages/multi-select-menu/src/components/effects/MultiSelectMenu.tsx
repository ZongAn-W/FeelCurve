"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { controlSurface } from "./control-surfaces";
import { row } from "./interaction-tools";
import { Reveal, stack } from "./control-parts";
import { SurfaceKey as Key, selected } from "./surface-parts";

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
      <Key
        style={{
          ...controlSurface,
          background: controlSurface.backgroundColor,
          width: 180,
          minHeight: 46,
        }}
        ref={trig}
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        {zh ? "材质" : "Materials"} · {items.filter(Boolean).length} {open ? "▴" : "▾"}
      </Key>
      {open && (
        <Reveal ms={ms} distance={lift}>
          <div
            style={{
              ...controlSurface,
              ...stack,
              gap: 3,
              padding: 7,
              borderRadius: 16,
              width: 180,
            }}
          >
            {(zh ? ["胡桃木", "陶土", "玻璃"] : ["Walnut", "Clay", "Glass"]).map((v, i) => (
              <label
                key={i}
                style={{
                  ...row,
                  ...(items[i] ? selected : {}),
                  cursor: "pointer",
                  width: "100%",
                  justifyContent: "start",
                  padding: "7px 12px",
                  borderRadius: 10,
                }}
              >
                <input
                  type="checkbox"
                  style={{ width: 16, height: 16, accentColor: "#147061" }}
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
