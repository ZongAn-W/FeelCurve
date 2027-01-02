"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HOLD } from "../../content/effects/hold-to-delete/constants";

const FULL = 100;

type HoldToDeleteMessages = {
  holding: string;
  cancelled: string;
  deleted: string;
};

type HoldToDeleteProps = {
  holdMs?: number;
  resetMs?: number;
  ringWidth?: number;
  /** visible label, also the base of the accessible name */
  label?: string;
  deletedLabel?: string;
  /** full localized accessible name; should state how many seconds to hold */
  ariaLabel?: string;
  messages?: Partial<HoldToDeleteMessages>;
  deleted?: boolean;
  onConfirm?: () => void;
  className?: string;
};

const DEFAULT_MESSAGES: HoldToDeleteMessages = {
  holding: "Hold to delete",
  cancelled: "Canceled",
  deleted: "Deleted",
};

export type HoldPoint = { x: number; y: number };
export type HoldRect = { left: number; top: number; right: number; bottom: number };

/** True while the point is inside the live button box, inclusive of its edges. */
export function isPointInHoldRect(point: HoldPoint, rect: HoldRect): boolean {
  return (
    point.x >= rect.left &&
    point.x <= rect.right &&
    point.y >= rect.top &&
    point.y <= rect.bottom
  );
}

/** Linear hold progress, clamped to 0..1, driven only by elapsed time. */
export function holdProgress(elapsedMs: number, holdMs: number): number {
  if (!Number.isFinite(holdMs) || holdMs <= 0) return 1;
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  return Math.min(1, elapsedMs / holdMs);
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type ActiveHold =
  | { source: "pointer"; pointerId: number }
  | { source: "keyboard"; key: string };

export function HoldToDelete({
  holdMs = HOLD.defaults.holdMs,
  resetMs = HOLD.defaults.resetMs,
  ringWidth = HOLD.defaults.ringWidth,
  label = "Delete project",
  deletedLabel = "Deleted",
  ariaLabel,
  messages,
  deleted = false,
  onConfirm,
  className = "",
}: HoldToDeleteProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const ringRef = useRef<SVGRectElement | null>(null);
  const rafRef = useRef(0);
  const startedAtRef = useRef(0);
  const progressRef = useRef(0);
  const activeRef = useRef<ActiveHold | null>(null);
  const completedRef = useRef(false);
  const retreatTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confirmRef = useRef(onConfirm);

  const [holding, setHolding] = useState(false);
  const [status, setStatus] = useState<"idle" | "holding" | "cancelled" | "confirmed">("idle");

  useEffect(() => {
    confirmRef.current = onConfirm;
  }, [onConfirm]);

  const setRingOffset = useCallback((offset: number, transitionMs: number | null) => {
    const el = ringRef.current;
    if (!el) return;
    el.style.transition =
      transitionMs === null ? "none" : `stroke-dashoffset ${transitionMs}ms linear`;
    el.style.strokeDashoffset = String(offset);
    const shown = 1 - offset / FULL;
    el.style.filter =
      shown > 0.85
        ? `brightness(${(1 + ((shown - 0.85) / 0.15) * 0.45).toFixed(3)})`
        : "";
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const clearRetreatTimer = useCallback(() => {
    if (retreatTimerRef.current !== null) {
      clearTimeout(retreatTimerRef.current);
      retreatTimerRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (!activeRef.current || completedRef.current) return;
    // Mark the round complete before notifying the parent so a synchronous
    // re-render or a duplicate frame cannot fire onConfirm twice.
    completedRef.current = true;
    activeRef.current = null;
    stopRaf();
    progressRef.current = 1;
    setHolding(false);
    setStatus("confirmed");
    setRingOffset(0, null);
    confirmRef.current?.();
  }, [setRingOffset, stopRaf]);

  const tick = useCallback(
    (now: number) => {
      if (!activeRef.current) return;
      const progress = holdProgress(now - startedAtRef.current, holdMs);
      progressRef.current = progress;
      setRingOffset(FULL * (1 - progress), null);
      if (progress >= 1) {
        finish();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    },
    [finish, holdMs, setRingOffset],
  );

  const start = useCallback(
    (source: ActiveHold) => {
      if (deleted || activeRef.current || completedRef.current) return;
      clearRetreatTimer();
      stopRaf();
      activeRef.current = source;
      progressRef.current = 0;
      setHolding(true);
      setStatus("holding");
      setRingOffset(FULL, null);
      startedAtRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    },
    [clearRetreatTimer, deleted, setRingOffset, stopRaf, tick],
  );

  const cancel = useCallback(() => {
    if (!activeRef.current) return;
    stopRaf();
    activeRef.current = null;
    setHolding(false);
    setStatus("cancelled");
    const shown = progressRef.current;
    progressRef.current = 0;
    clearRetreatTimer();
    if (prefersReducedMotion()) {
      setRingOffset(FULL, null);
      return;
    }
    const retreatMs = Math.round(shown * resetMs);
    setRingOffset(FULL, retreatMs);
    retreatTimerRef.current = setTimeout(
      () => {
        setRingOffset(FULL, null);
        retreatTimerRef.current = null;
      },
      retreatMs + 40,
    );
  }, [clearRetreatTimer, resetMs, setRingOffset, stopRaf]);

  const cancelRef = useRef(cancel);
  cancelRef.current = cancel;

  useEffect(() => {
    stopRaf();
    clearRetreatTimer();
    activeRef.current = null;
    setHolding(false);
    if (deleted) {
      completedRef.current = true;
      progressRef.current = 1;
      setStatus("confirmed");
      setRingOffset(0, null);
    } else {
      completedRef.current = false;
      progressRef.current = 0;
      setStatus("idle");
      setRingOffset(FULL, null);
    }
  }, [deleted, holdMs, clearRetreatTimer, setRingOffset, stopRaf]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") cancelRef.current();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const onWindowBlur = () => cancelRef.current();
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, []);

  useEffect(
    () => () => {
      stopRaf();
      clearRetreatTimer();
      activeRef.current = null;
    },
    [clearRetreatTimer, stopRaf],
  );

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (deleted || completedRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!event.isPrimary) return;
    event.preventDefault();
    buttonRef.current?.focus({ preventScroll: true });
    start({ source: "pointer", pointerId: event.pointerId });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const active = activeRef.current;
    if (!active || active.source !== "pointer" || active.pointerId !== event.pointerId) {
      return;
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (
      !isPointInHoldRect(
        { x: event.clientX, y: event.clientY },
        { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
      )
    ) {
      cancelRef.current();
    }
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLButtonElement>) {
    const active = activeRef.current;
    if (!active || active.source !== "pointer" || active.pointerId !== event.pointerId) {
      return;
    }
    cancelRef.current();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (deleted) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (activeRef.current || completedRef.current) return;
      start({ source: "keyboard", key: event.key });
      return;
    }
    if (event.key === "Escape") {
      if (!activeRef.current) return;
      event.preventDefault();
      cancelRef.current();
    }
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    const active = activeRef.current;
    if (!active || active.source !== "keyboard" || active.key !== event.key) return;
    event.preventDefault();
    cancelRef.current();
  }

  const seconds = (holdMs / 1000).toFixed(1);
  const state = deleted ? "deleted" : holding ? "holding" : "idle";
  const palette = deleted
    ? HOLD.colors.deleted
    : holding
      ? HOLD.colors.holding
      : HOLD.colors.idle;
  const accessibleName = deleted
    ? deletedLabel
    : ariaLabel ?? `${label} — hold ${seconds}s to confirm`;
  const copy = { ...DEFAULT_MESSAGES, ...messages };
  const statusText =
    status === "holding"
      ? copy.holding
      : status === "cancelled"
        ? copy.cancelled
        : status === "confirmed"
          ? copy.deleted
          : "";

  const ringBox = {
    width: HOLD.button.width + HOLD.ring.outset * 2,
    height: HOLD.button.height + HOLD.ring.outset * 2,
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      data-state={state}
      data-demo="hold-to-delete"
      aria-label={accessibleName}
      aria-disabled={deleted}
      className={`relative inline-flex select-none items-center justify-center gap-[10px] rounded-[14px] border bg-transparent px-4 text-[13px] font-medium outline-none transition-[background-color,border-color,color] duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#c9f45a] ${className}`}
      style={{
        width: HOLD.button.width,
        height: HOLD.button.height,
        borderColor: palette.border,
        backgroundColor: palette.background,
        color: deleted ? `var(--demo-green, ${palette.text})` : `var(--demo-text, ${palette.text})`,
        fontSize: HOLD.button.fontSize,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={() => cancelRef.current()}
      onContextMenu={(event) => event.preventDefault()}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute transition-opacity duration-[160ms] ease-linear motion-reduce:transition-none"
        style={{
          left: -HOLD.ring.outset - 1,
          top: -HOLD.ring.outset - 1,
          width: ringBox.width,
          maxWidth: "none",
          height: ringBox.height,
          opacity: deleted ? 0 : 1,
        }}
        viewBox={`0 0 ${ringBox.width} ${ringBox.height}`}
      >
        <rect
          x={HOLD.ring.outset}
          y={HOLD.ring.outset}
          width={HOLD.button.width}
          height={HOLD.button.height}
          rx={HOLD.button.radius}
          fill="none"
          stroke={`var(--demo-border, ${HOLD.colors.ringTrack})`}
          strokeWidth={ringWidth}
        />
        <rect
          ref={ringRef}
          x={HOLD.ring.outset}
          y={HOLD.ring.outset}
          width={HOLD.button.width}
          height={HOLD.button.height}
          rx={HOLD.button.radius}
          fill="none"
          stroke={`var(--demo-green, ${HOLD.colors.ringProgress})`}
          strokeWidth={ringWidth}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={100}
          style={{ strokeDashoffset: FULL }}
        />
      </svg>

      {deleted ? (
        <svg
          aria-hidden="true"
          width={HOLD.icon.size}
          height={HOLD.icon.size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative"
        >
          <path d="M5 12.5l4.2 4L19 7" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          width={HOLD.icon.size}
          height={HOLD.icon.size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={HOLD.icon.stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative"
        >
          <path d="M4 7h16" />
          <path d="M9 7V5h6v2" />
          <path d="M6 7l1 12h10l1-12" />
          <path d="M10 11v5" />
          <path d="M14 11v5" />
        </svg>
      )}

      <span className="relative truncate">{deleted ? deletedLabel : label}</span>
      <span className="relative font-mono text-[10px] tracking-wide opacity-60">
        {deleted ? "" : `${seconds}s`}
      </span>
      <span aria-live="polite" className="sr-only">
        {statusText}
      </span>
    </button>
  );
}
