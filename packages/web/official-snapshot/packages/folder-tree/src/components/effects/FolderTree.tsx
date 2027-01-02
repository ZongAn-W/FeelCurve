"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { accent } from "./interaction-tools";
import { Key, Reveal, box, stack } from "./control-parts";

export function FolderTree({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [open, show] = useState(true),
    [file, set] = useState(0);
  const root = useRef<HTMLButtonElement>(null);
  return (
    <div
      style={box}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "ArrowLeft") {
          show(false);
          root.current?.focus();
        }
        if (e.key === "ArrowRight") show(true);
      }}
    >
      <Key ref={root} aria-expanded={open} onClick={() => show(!open)}>
        {open ? "▾" : "▸"} {zh ? "插图" : "Illustrations"}
      </Key>
      {open && (
        <Reveal ms={ms} distance={travel}>
          <div style={{ ...stack, borderLeft: "2px solid " + accent, paddingLeft: 18 }}>
            {["lake.svg", "sun.svg"].map((s, i) => (
              <Key key={s} aria-pressed={file === i} onClick={() => set(i)}>
                {s}
              </Key>
            ))}
          </div>
        </Reveal>
      )}
    </div>
  );
}
