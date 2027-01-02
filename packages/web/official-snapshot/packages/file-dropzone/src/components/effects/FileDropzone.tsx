"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { accent } from "./interaction-tools";
import { Key, Reveal, stack, tint } from "./control-parts";

export function FileDropzone({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [names, set] = useState<string[]>([]),
    [over, hover] = useState(false);
  function add(items: string[]) {
    set((prev) => [...prev, ...items].slice(-2));
  }
  return (
    <div style={{ ...stack, width: "100%" }}>
      <Key
        style={{
          width: "94%",
          border: "2px dashed " + accent,
          background: over ? tint : "var(--demo-panel, var(--color-surface))",
          minHeight: 54,
          transform: over ? "translateY(-" + lift + "px)" : "none",
          transition: "transform " + ms + "ms",
        }}
        onDragOver={(e) => {
          e.preventDefault();
          hover(true);
        }}
        onDragLeave={() => hover(false)}
        onDrop={(e) => {
          e.preventDefault();
          hover(false);
          add(Array.from(e.dataTransfer.files, (f) => f.name));
        }}
        onClick={() => add(["sample-" + (names.length + 1) + ".png"])}
      >
        {zh ? "拖入文件或添加示例" : "Drop files or add a sample"}
      </Key>
      <Reveal key={JSON.stringify(names)} ms={ms} distance={lift}>
        <output
          style={{
            display: "block",
            maxWidth: 210,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {names.join(" · ") || (zh ? "未选择文件" : "No files selected")}
        </output>
      </Reveal>
      <Key disabled={!names.length} onClick={() => set(names.slice(0, -1))}>
        {zh ? "撤回" : "Undo"}
      </Key>
    </div>
  );
}
