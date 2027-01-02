"use client";
import { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { fill, frame, accent, landscape } from "./interaction-tools";

export function PageWipe({
  zh,
  pause,
  duration,
}: {
  zh: boolean;
  pause: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [page, setPage] = useState(0);
  const cover = useRef<HTMLSpanElement>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  function swap() {
    if (busy) return;
    if (!ms) {
      setPage(1 - page);
      return;
    }
    setBusy(true);
    const total = ms + pause;
    cover.current?.animate(
      [
        { translate: "-100%", offset: 0 },
        { translate: "0", offset: ms / 2 / total },
        { translate: "0", offset: 1 - ms / 2 / total },
        { translate: "100%", offset: 1 },
      ],
      { duration: total, easing: "linear" },
    );
    timer.current = setTimeout(() => {
      setPage(1 - page);
      timer.current = setTimeout(() => setBusy(false), total - ms / 2);
    }, ms / 2);
  }
  return (
    <button
      type="button"
      aria-busy={busy}
      aria-label={page ? (zh ? "返回上一页" : "Previous page") : zh ? "前往下一页" : "Next page"}
      style={{
        ...frame,
        background: landscape(page + 3),
        color: "white",
        fontSize: 26,
        fontWeight: 700,
      }}
      onClick={swap}
    >
      {page ? "02 ←" : "01 →"}
      <span ref={cover} style={{ ...fill, background: accent, translate: "100%" }} />
    </button>
  );
}
