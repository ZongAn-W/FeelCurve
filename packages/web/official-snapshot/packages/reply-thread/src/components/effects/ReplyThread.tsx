"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, accent } from "./interaction-tools";
import { Key, Reveal, box, field, stack } from "./control-parts";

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
  return (
    <div style={box}>
      <Key aria-expanded={open} onClick={() => show(!open)}>
        {zh ? "何时发布？" : "When do we ship?"} · {list.length + 1} {open ? "▴" : "▾"}
      </Key>
      {open && (
        <Reveal ms={ms} distance={travel}>
          <div
            style={{
              ...stack,
              borderLeft: "2px solid " + accent,
              paddingLeft: 12,
              width: 208,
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
            <form
              style={{ ...row, width: "100%" }}
              onSubmit={(e) => {
                e.preventDefault();
                if (q.trim()) {
                  set([q.trim(), ...list]);
                  edit("");
                }
              }}
            >
              <input
                aria-label={label}
                placeholder={label}
                maxLength={60}
                style={field}
                value={q}
                onChange={(e) => edit(e.target.value)}
              />
              <Key type="submit" aria-label={label} disabled={!q.trim()}>
                ↑
              </Key>
            </form>
          </div>
        </Reveal>
      )}
    </div>
  );
}
