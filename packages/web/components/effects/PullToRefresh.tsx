"use client";

// Interaction inspired by 夏夏的AI灵感 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/36-pull-jelly.js
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

type Status = "idle" | "pull" | "ready" | "busy" | "done" | "error";

export function pullState(distance: number, threshold: number) {
  return {
    status: distance >= threshold ? "ready" : distance > 0 ? "pull" : "idle",
    offset: Math.min(62, Math.max(0, distance) * 0.55),
  } as const;
}

export function PullToRefresh({
  children,
  onRefresh,
  threshold,
  returnMs,
  labels,
}: {
  children: ReactNode;
  onRefresh: (signal: AbortSignal) => Promise<void>;
  threshold: number;
  returnMs: number;
  labels: Record<Status | "action" | "list", string>;
}) {
  const list = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; y: number } | null>(null);
  const request = useRef<AbortController | null>(null);
  const [atTop, setAtTop] = useState(true);
  const [distance, setDistance] = useState<number | null>(null);
  const [result, setResult] = useState<Status>("idle");
  const pull = pullState(distance ?? 0, threshold);
  const status = distance === null ? result : pull.status;
  const busy = status === "busy";

  function cancel() {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    if (list.current?.hasPointerCapture(active.id)) list.current.releasePointerCapture(active.id);
    setDistance(null);
  }

  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      request.current?.abort();
    };
  }, []);

  async function refresh() {
    if (request.current) return;
    cancel();
    const controller = new AbortController();
    request.current = controller;
    setResult("busy");
    try {
      await onRefresh(controller.signal);
      if (!controller.signal.aborted) setResult("done");
    } catch {
      if (!controller.signal.aborted) setResult("error");
    } finally {
      request.current = null;
    }
  }

  function update(event: PointerEvent<HTMLDivElement>, release = false) {
    if (drag.current?.id !== event.pointerId) return;
    const dy = event.clientY - drag.current.y;
    if (event.currentTarget.scrollTop > 0 || dy < 0) return cancel();
    if (!release) return setDistance(dy);
    cancel();
    if (pullState(dy, threshold).status === "ready") void refresh();
  }

  return (
    <div
      data-demo="pull-to-refresh"
      data-status={status}
      className="w-full rounded-2xl border border-line bg-surface p-3 text-ink shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 pb-2 text-xs">
        <span role="status" className="flex items-center gap-2 font-medium">
          <span
            aria-hidden
            className="grid size-6 place-items-center rounded-full bg-blue-600 text-base text-white motion-reduce:transition-none motion-safe:transition-transform"
            style={{
              transform:
                status === "ready" ? "rotate(180deg)" : "scaleY(" + (1 + pull.offset / 180) + ")",
            }}
          >
            {busy ? "…" : status === "done" ? "✓" : status === "error" ? "!" : "↓"}
          </span>
          {labels[status]}
        </span>
        <button
          type="button"
          className="rounded-lg border border-line px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-500"
          aria-disabled={busy}
          onClick={() => void refresh()}
          onKeyDown={(event) => {
            if (event.repeat) event.preventDefault();
          }}
        >
          {labels.action}
        </button>
      </div>
      <div
        ref={list}
        tabIndex={0}
        role="region"
        aria-busy={busy}
        aria-label={labels.list}
        className="h-28 cursor-grab select-none overflow-y-auto rounded-lg focus-visible:outline-2 focus-visible:outline-blue-500 active:cursor-grabbing"
        style={{ touchAction: atTop && !busy ? "pan-x pan-down pinch-zoom" : "auto" }}
        onScroll={(event) => {
          setAtTop(event.currentTarget.scrollTop <= 0);
          if (event.currentTarget.scrollTop > 0) cancel();
        }}
        onPointerDown={(event) => {
          if (
            request.current ||
            drag.current ||
            !event.isPrimary ||
            event.button !== 0 ||
            event.currentTarget.scrollTop > 0
          )
            return;
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, y: event.clientY };
          setResult("idle");
          setDistance(0);
        }}
        onPointerMove={(event) => update(event)}
        onPointerUp={(event) => update(event, true)}
        onPointerCancel={(event) => {
          if (event.pointerId === drag.current?.id) cancel();
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerId === drag.current?.id) cancel();
        }}
        onBlur={cancel}
        onKeyDown={(event) => {
          if (event.key === "Escape") cancel();
        }}
      >
        <div
          className="motion-reduce:transition-none motion-safe:transition-transform motion-safe:ease-out"
          style={{
            transform: "translateY(" + (busy ? 12 : pull.offset) + "px)",
            transitionDuration: (distance === null ? returnMs : 0) + "ms",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
