"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, accent } from "./interaction-tools";
import { SurfaceKey as Key } from "./surface-parts";
import { Reveal, stack } from "./control-parts";

export function SplitSave({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [open, show] = useState(false),
    [count, set] = useState(0),
    [copy, mode] = useState(false);
  const arrow = useRef<HTMLButtonElement>(null);
  function close() {
    show(false);
    arrow.current?.focus();
  }
  function save(asCopy: boolean) {
    set(count + 1);
    mode(asCopy);
    if (open) close();
  }
  return (
    <div
      style={stack}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div style={{ ...row, gap: 2 }}>
        <Key
          style={{
            background: accent,
            color: "white",
            width: 118,
            minHeight: 46,
            fontSize: 15,
            borderRadius: "14px 3px 3px 14px",
          }}
          onClick={() => save(false)}
        >
          {zh ? "保存" : "Save"}
        </Key>
        <Key
          ref={arrow}
          style={{
            minHeight: 46,
            minWidth: 48,
            background: accent,
            color: "white",
            borderRadius: "3px 14px 14px 3px",
          }}
          aria-label={zh ? "其他操作" : "More actions"}
          aria-expanded={open}
          onClick={() => show(!open)}
        >
          ▾
        </Key>
      </div>
      {open && (
        <Reveal ms={ms} distance={-travel}>
          <Key
            style={{ background: "light-dark(#fff,#2b2c32)", minWidth: 166 }}
            onClick={() => save(true)}
          >
            {zh ? "另存副本" : "Save a copy"}
          </Key>
        </Reveal>
      )}
      <Reveal ms={ms} key={count} distance={travel}>
        <output>
          {copy ? (zh ? "副本" : "Copy") : zh ? "已保存" : "Saved"} · {count}
        </output>
      </Reveal>
    </div>
  );
}
