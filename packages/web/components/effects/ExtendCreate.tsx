"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, accent, spring } from "./interaction-tools";
import { Key, stack } from "./control-parts";

export function ExtendCreate({
  zh,
  width,
  duration,
}: {
  zh: boolean;
  width: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [open, show] = useState(false),
    [count, set] = useState(0);
  return (
    <div style={stack}>
      <output>
        {zh ? "笔记" : "Notes"} · {count}
      </output>
      <Key
        aria-label={zh ? "新建笔记" : "New note"}
        aria-expanded={open}
        onKeyDown={(e) => {
          if (e.key === "Escape") show(false);
        }}
        onClick={() => {
          if (open) set(count + 1);
          show(!open);
        }}
        style={{
          ...row,
          width: open ? width : 54,
          height: 54,
          borderRadius: 28,
          background: accent,
          color: "white",
          transition: "width " + ms + "ms " + spring,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <span style={{ fontSize: 24 }}>+</span>
        {open && (zh ? "新建" : "Create")}
      </Key>
    </div>
  );
}
