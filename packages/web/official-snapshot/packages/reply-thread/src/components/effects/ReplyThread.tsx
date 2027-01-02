"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, accent } from "./interaction-tools";
import { Reveal, stack } from "./control-parts";
import { SurfaceKey as Key, tray as box, editor as field, quiet, selected } from "./surface-parts";

export function ReplyThread({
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
    [list, set] = useState<string[]>([]),
    [q, edit] = useState("");
  const label = zh ? "回复" : "Reply";
  function send() {
    if (q.trim()) {
      set([q.trim(), ...list]);
      edit("");
    }
  }
  return (
    <div style={box}>
      <Key style={{ ...quiet, fontSize: 15 }} aria-expanded={open} onClick={() => show(!open)}>
        {zh ? "何时发布？" : "When do we ship?"} · {list.length + 1} {open ? "▴" : "▾"}
      </Key>
      {open && (
        <Reveal ms={ms} distance={travel}>
          <div
            style={{
              ...stack,
              borderLeft: "2px solid " + accent,
              paddingLeft: 12,
              width: 216,
              justifyItems: "start",
            }}
          >
            <div
              style={{ maxHeight: 48, width: "100%", overflow: "auto", overflowWrap: "anywhere" }}
              aria-live="polite"
            >
              {[...list, zh ? "周五" : "Friday"].map((msg, i) => (
                <div key={i}>{msg}</div>
              ))}
            </div>
            <div style={{ ...row, width: "100%", gap: 6 }}>
              <input
                aria-label={label}
                placeholder={label}
                maxLength={60}
                style={field}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send();
                  }
                }}
                value={q}
                onChange={(e) => edit(e.target.value)}
              />
              <Key
                style={q.trim() ? { ...selected, fontSize: 18 } : { fontSize: 18 }}
                onClick={send}
                aria-label={label}
                disabled={!q.trim()}
              >
                ↑
              </Key>
            </div>
          </div>
        </Reveal>
      )}
    </div>
  );
}
