"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Reveal } from "./control-parts";
import { SurfaceKey as Key, tray as box, quiet, selected } from "./surface-parts";

export function FoldingBreadcrumb({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [depth, setDepth] = useState(4),
    [open, setOpen] = useState(false);
  const labels = zh ? ["首页", "文档", "图片", "海报"] : ["Home", "Docs", "Art", "Print"];
  const toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    toggle.current?.focus();
  }
  return (
    <div
      style={box}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div style={{ ...row, gap: 3 }}>
        {labels.slice(0, depth).map((v, i) =>
          depth === 4 && (i === 1 || i === 2) ? (
            i === 2 ? null : (
              <Key
                key={i}
                ref={toggle}
                aria-label={zh ? "上级目录" : "Parent folders"}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                …
              </Key>
            )
          ) : (
            <Key
              key={i}
              style={i === depth - 1 ? selected : quiet}
              aria-current={i === depth - 1 ? "page" : undefined}
              onClick={() => {
                setDepth(i + 1);
                setOpen(false);
              }}
            >
              {v}
            </Key>
          ),
        )}
      </div>
      {open ? (
        <Reveal ms={ms} distance={travel}>
          <div style={{ ...row, gap: 3 }}>
            {labels.slice(1, 3).map((v, i) => (
              <Key
                key={v}
                style={quiet}
                onClick={() => {
                  setDepth(i + 2);
                  setOpen(false);
                }}
              >
                {v}
              </Key>
            ))}
          </div>
        </Reveal>
      ) : (
        <Key
          style={quiet}
          onClick={() => {
            setDepth(4);
            setOpen(true);
          }}
        >
          {zh ? "完整路径" : "Full path"}
        </Key>
      )}
    </div>
  );
}
