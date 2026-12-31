"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Key, Reveal, box } from "./control-parts";

export function ShortcutRecorder({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [chord, set] = useState(""),
    [record, arm] = useState(false);
  return (
    <div style={box}>
      <Key
        aria-pressed={record}
        onClick={() => arm(true)}
        onBlur={() => arm(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            arm(false);
            return;
          }
          if (
            !record ||
            e.repeat ||
            !(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) ||
            !/^Key[A-Z]$/.test(e.code)
          )
            return;
          e.preventDefault();
          set(
            [
              e.ctrlKey && "Ctrl",
              e.metaKey && "Meta",
              e.altKey && "Alt",
              e.shiftKey && "Shift",
              e.code.slice(-1),
            ]
              .filter(Boolean)
              .join(" + "),
          );
          arm(false);
        }}
      >
        {record ? (zh ? "请按组合键" : "Press a shortcut") : zh ? "录制快捷键" : "Record shortcut"}
      </Key>
      <Reveal ms={ms} distance={travel} key={chord}>
        <output>{chord || "⌘ + ?"}</output>
      </Reveal>
      <Key disabled={!chord} onClick={() => set("")}>
        {zh ? "清除" : "Clear"}
      </Key>
    </div>
  );
}
