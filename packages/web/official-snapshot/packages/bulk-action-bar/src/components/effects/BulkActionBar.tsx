"use client";
import { controlSurface, controlWell } from "./control-surfaces";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, row, panel, keycap, accent, spring, landscape } from "./interaction-tools";

export function BulkActionBar({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [items, setItems] = useState<number[]>([]);
  const first = useRef<HTMLButtonElement>(null);
  return (
    <div style={{ ...center, width: "100%", gap: 10 }}>
      <div style={row}>
        {[0, 1, 2].map((i) => (
          <button
            type="button"
            key={i}
            ref={i ? null : first}
            aria-pressed={items.includes(i)}
            aria-label={(zh ? "图片 " : "Picture ") + (i + 1)}
            style={{
              ...keycap,
              boxShadow: "none",
              width: 66,
              height: 64,
              background: landscape(i + 3),
              fontSize: 22,
              color: "white",
              border: items.includes(i) ? "3px solid " + accent : "none",
            }}
            onClick={() =>
              setItems((prev) => (prev.includes(i) ? prev.filter((j) => j !== i) : [...prev, i]))
            }
          >
            {items.includes(i) ? "✓" : ""}
          </button>
        ))}
      </div>
      <div
        inert={!items.length}
        style={{
          ...panel,
          ...controlSurface,
          ...row,
          padding: "5px 5px 5px 16px",
          opacity: items.length ? 1 : 0,
          transform: "translateY(" + (items.length ? 0 : lift) + "px)",
          transition: "transform " + ms + "ms " + spring + ",opacity " + ms + "ms",
        }}
      >
        <output>{zh ? "已选 " + items.length : items.length + " selected"}</output>
        <button
          type="button"
          style={{ ...keycap, border: 0, boxShadow: "none", background: controlWell, fontSize: 13 }}
          onClick={() => {
            setItems([]);
            first.current?.focus();
          }}
        >
          {zh ? "清空" : "Clear"}
        </button>
      </div>
    </div>
  );
}
