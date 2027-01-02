"use client";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState } from "react";
import type { CSSProperties } from "react";
import { Action, blue, inset, spreadRow, hint } from "./motion-controls";
import { fieldColors, plainSurface } from "./control-surfaces";

const mods = ["Control", "Meta", "Alt", "Shift"];
const names = ["Ctrl", "Meta", "Alt", "Shift"];
export function ShortcutRecorder({
  zh,
  travel,
  duration,
  stagger = 50,
  tilt = 12,
}: {
  zh: boolean;
  travel: number;
  duration: number;
  stagger?: number;
  tilt?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [chord, save] = useState<string[]>([]);
  const [run, replay] = useState(0);
  const [held, hold] = useState<string[]>([]);
  const [record, arm] = useState(false);
  const keys = record ? held : chord;
  const stop = () => {
    arm(false);
    hold([]);
  };
  return (
    <div style={plainSurface}>
      <div style={{ ...spreadRow, ...hint }}>
        <span>
          {record ? (zh ? "按组合键" : "Press a shortcut") : zh ? "当前快捷键" : "Current shortcut"}
        </span>
        <span style={{ color: blue }}>
          {record ? "Esc" : chord.length ? (zh ? "已设置" : "Saved") : zh ? "未设置" : "Unassigned"}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: 82,
          backgroundColor: record ? fieldColors.focused : inset,
          transition: ms ? "background-color 160ms ease" : "none",
          borderRadius: 13,
          margin: "10px 0",
        }}
      >
        <output
          aria-live="polite"
          style={{ display: "flex", gap: 4, alignItems: "center", fontSize: 12 }}
        >
          {(keys.length ? keys : record ? ["…"] : ["⌘", "?"]).map((key, i, arr) => (
            <span key={run + key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {i > 0 && <span style={hint}> + </span>}
              <kbd
                style={
                  {
                    "--drop": -travel + "px",
                    "--tilt": tilt + "deg",
                    animation:
                      keys.length && ms
                        ? "fc-keycap " + ms + "ms ease-out " + i * stagger + "ms backwards"
                        : "none",
                    background: "light-dark(#fff, #414249)",
                    borderRadius: 9,
                    boxShadow: "0 3px light-dark(#d6dae2, #272931), 0 5px 7px #0001",
                    minWidth: arr.length > 3 ? 22 : 42,
                    padding: arr.length > 3 ? "9px 2px" : "9px 7px",
                    textAlign: "center",
                    fontSize: arr.length > 3 ? 10 : 15,
                    color: blue,
                    fontWeight: 700,
                  } as CSSProperties
                }
              >
                {key}
              </kbd>
            </span>
          ))}
        </output>
        <style>
          {
            "@keyframes fc-keycap{from{transform:translateY(var(--drop)) rotate(var(--tilt));opacity:.3}72%{transform:translateY(3px)}to{transform:none;opacity:1}}"
          }
        </style>
      </div>
      <div style={spreadRow}>
        <Action
          aria-pressed={record}
          style={{ flex: 1, background: "#345dc3", color: "white" }}
          onBlur={stop}
          onClick={() => {
            if (record) stop();
            else arm(true);
          }}
          onKeyUp={(e) => {
            if (record && mods.includes(e.key))
              hold((h) => h.filter((k) => k !== names[mods.indexOf(e.key)]));
          }}
          onKeyDown={(e) => {
            if (!record || e.repeat) return;
            if (e.key === "Escape") {
              stop();
              return;
            }
            const active = names.filter((_, i) => [e.ctrlKey, e.metaKey, e.altKey, e.shiftKey][i]);
            if (mods.includes(e.key)) {
              hold((h) => [
                ...h.filter((k) => active.includes(k)),
                ...active.filter((k) => !h.includes(k)),
              ]);
              return;
            }
            if (!active.length || !/^Key[A-Z]$/.test(e.code)) return;
            e.preventDefault();
            save([
              ...held.filter((k) => active.includes(k)),
              ...active.filter((k) => !held.includes(k)),
              e.code.slice(-1),
            ]);
            stop();
          }}
        >
          {record ? (zh ? "取消" : "Cancel") : zh ? "录制快捷键" : "Record shortcut"}
        </Action>
        <Action
          disabled={!chord.length}
          onClick={() => {
            stop();
            save([]);
          }}
        >
          {zh ? "清除" : "Clear"}
        </Action>
        <Action
          aria-label={zh ? "试用 Shift 加 M" : "Try Shift plus M"}
          onClick={() => {
            stop();
            replay((r) => r + 1);
            save(["Shift", "M"]);
          }}
        >
          {zh ? "试按" : "Try"}
        </Action>
      </div>
    </div>
  );
}
