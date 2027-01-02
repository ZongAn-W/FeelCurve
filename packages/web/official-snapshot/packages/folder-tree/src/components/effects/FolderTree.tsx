"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { accent } from "./interaction-tools";
import { Reveal, stack } from "./control-parts";
import { SurfaceKey as Key, tray as box, quiet, selected } from "./surface-parts";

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
      style={{ ...box, maxWidth: 218, justifyItems: "start" }}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "ArrowLeft") {
          show(false);
          root.current?.focus();
        }
        if (e.key === "ArrowRight") show(true);
      }}
    >
      <Key
        style={{ background: "transparent", fontSize: 15 }}
        ref={root}
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        {open ? "▾" : "▸"} {zh ? "插图" : "Illustrations"}
      </Key>
      {open && (
        <Reveal ms={ms} distance={travel}>
          <div
            style={{
              ...stack,
              gap: 4,
              marginLeft: 16,
              borderLeft: "2px solid " + accent,
              paddingLeft: 18,
            }}
          >
            {["lake.svg", "sun.svg"].map((s, i) => (
              <Key
                style={{ ...(file === i ? selected : quiet), width: 142, justifyContent: "start" }}
                key={s}
                aria-pressed={file === i}
                onClick={() => set(i)}
              >
                {s}
              </Key>
            ))}
          </div>
        </Reveal>
      )}
    </div>
  );
}
