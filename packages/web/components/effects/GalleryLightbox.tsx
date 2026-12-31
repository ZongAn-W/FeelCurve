"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, landscape, fill } from "./interaction-tools";
import { Key, stack } from "./control-parts";

export function GalleryLightbox({
  zh,
  zoom,
  duration,
}: {
  zh: boolean;
  zoom: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0),
    [open, show] = useState(false),
    [large, grow] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  function change(dir: number) {
    set((n + dir + 3) % 3);
    grow(false);
  }
  function close() {
    grow(false);
    show(false);
    opener.current?.focus();
  }
  return (
    <div
      style={stack}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
        if (open && e.key === "ArrowLeft") change(-1);
        if (open && e.key === "ArrowRight") change(1);
      }}
    >
      <Key
        ref={opener}
        aria-label={open ? (zh ? "缩放" : "Zoom") : zh ? "打开照片" : "Open photo"}
        aria-expanded={open}
        style={{
          width: open ? 220 : 148,
          height: open ? 104 : 96,
          overflow: "hidden",
          padding: 0,
          transition: "width " + ms + "ms",
        }}
        onClick={() => (open ? grow(!large) : show(true))}
      >
        <span
          style={{
            ...fill,
            background: landscape(n + 3),
            transform: large ? "scale(" + zoom / 100 + ")" : "none",
            transition: "transform " + ms + "ms",
          }}
        />
      </Key>
      {open ? (
        <div style={row}>
          <Key aria-label={zh ? "上一张" : "Previous"} onClick={() => change(-1)}>
            ‹
          </Key>
          <output>{n + 1} / 3</output>
          <Key aria-label={zh ? "下一张" : "Next"} onClick={() => change(1)}>
            ›
          </Key>
          <Key aria-label={zh ? "关闭" : "Close"} onClick={close}>
            ×
          </Key>
        </div>
      ) : (
        <span>{zh ? "查看照片" : "View photo"}</span>
      )}
    </div>
  );
}
