"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { TOAST_EXIT } from "../../content/effects/toast-exit/constants";

const T = TOAST_EXIT.toast;
const PITCH = T.height + T.gap;

/**
 * The outer slot only owns vertical position (a transform), while the inner
 * toast owns horizontal entrance / exit keyframes. Keeping the two layers
 * separate lets closeGaps compact the stack without fighting the exit motion.
 */
const STYLES = `@keyframes toast-exit-in {
  from {
    opacity: 0;
    transform: translateX(calc(-1 * var(--toast-travel, ${TOAST_EXIT.defaults.travel}px)));
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes toast-exit-out {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(var(--toast-travel, ${TOAST_EXIT.defaults.travel}px));
  }
}

.toast-exit-slot {
  position: absolute;
  transition: transform var(--toast-shift-duration, ${TOAST_EXIT.gapShiftMs}ms) var(--toast-shift-ease, ${TOAST_EXIT.gapEase});
}

.toast-exit-slot[data-close-gaps="false"] {
  transition: none;
}

.toast-exit-item {
  animation: toast-exit-in var(--toast-enter-duration, ${TOAST_EXIT.defaults.enterMs}ms) ${TOAST_EXIT.enterEase} both;
}

.toast-exit-item[data-exiting="true"] {
  pointer-events: none;
  animation: toast-exit-out var(--toast-exit-duration, ${TOAST_EXIT.defaults.exitMs}ms) ${TOAST_EXIT.exitEase} both;
}

@media (prefers-reduced-motion: reduce) {
  .toast-exit-slot {
    transition: none !important;
  }

  .toast-exit-item {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }

  .toast-exit-item[data-exiting="true"] {
    opacity: 0 !important;
  }
}`;

type CSSVarStyle = CSSProperties & Record<`--${string}`, string>;

export type ToastKind = "success" | "error";

export type ToastStackHandle = {
  /** Push a toast. Repeated text that is already on screen is ignored. */
  push: (message: string, kind?: ToastKind) => void;
};

export type ToastStackProps = {
  enterMs?: number;
  exitMs?: number;
  travel?: number;
  /** How long a toast stays before leaving on its own, in ms. */
  holdMs?: number;
  /** Maximum number of simultaneous toasts. */
  max?: number;
  /** Pull remaining toasts into the vacated slot after an exit completes. */
  closeGaps?: boolean;
  /** Keep toasts until dismissed manually; the host owns their lifetime. */
  persistent?: boolean;
  /** Accessible label of every close button. */
  closeLabel?: string;
  className?: string;
};

type ToastEntry = {
  id: number;
  message: string;
  /** Frozen copy of the text, taken the moment the exit starts. */
  snapshot: string | null;
  kind: ToastKind;
  slot: number;
  exiting: boolean;
};

function ToastIcon({ kind }: { kind: ToastKind }) {
  const color =
    kind === "error" ? "border-[#ff8b7a]/40 text-[#ff8b7a] stage-light:border-red-200 stage-light:text-red-700" : "border-[#c9f45a]/40 text-[#c9f45a] stage-light:border-lime-300 stage-light:text-lime-700";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full border ${color}`}
      style={{ width: T.icon, height: T.icon }}
    >
      <svg
        viewBox="0 0 16 16"
        className="h-3 w-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === "error" ? (
          <>
            <path d="M8 4.4v4.2" />
            <circle cx="8" cy="11.4" r="0.9" fill="currentColor" stroke="none" />
          </>
        ) : (
          <path d="M3.6 8.4l2.8 2.8 6-6" />
        )}
      </svg>
    </span>
  );
}

export const ToastStack = forwardRef<ToastStackHandle, ToastStackProps>(
  function ToastStack(
    {
      enterMs = TOAST_EXIT.defaults.enterMs,
      exitMs = TOAST_EXIT.defaults.exitMs,
      travel = TOAST_EXIT.defaults.travel,
      holdMs = TOAST_EXIT.defaults.holdMs,
      max = TOAST_EXIT.maxStack,
      closeGaps = TOAST_EXIT.defaults.closeGaps,
      persistent = false,
      closeLabel = "Dismiss",
      className,
    },
    ref,
  ) {
    const [toasts, setToasts] = useState<ToastEntry[]>([]);

    // One mutable list + one React state: holds and exits run from timers and
    // must always read the latest stack, never a stale render snapshot.
    const listRef = useRef<ToastEntry[]>([]);
    const nextId = useRef(0);
    const enterTimers = useRef(new Map<number, number>());
    const holdTimers = useRef(new Map<number, number>());
    const exitTimers = useRef(new Map<number, number>());
    const holdRemaining = useRef(new Map<number, number>());
    const holdStartedAt = useRef(new Map<number, number>());
    const pauseReasons = useRef(new Map<number, Set<string>>());
    const closeGapsRef = useRef(closeGaps);
    const persistentRef = useRef(persistent);
    closeGapsRef.current = closeGaps;
    persistentRef.current = persistent;

    const commit = (next: ToastEntry[]) => {
      // With closeGaps the array index is the slot, so removing an entry after
      // its exit pulls every later toast down by exactly one pitch. Fixed-slot
      // mode keeps the assigned slot numbers untouched.
      const normalized = closeGapsRef.current
        ? next.map((entry, index) => ({ ...entry, slot: index }))
        : next;
      listRef.current = normalized;
      setToasts(normalized);
    };

    const clearEntrance = (id: number) => {
      window.clearTimeout(enterTimers.current.get(id));
      enterTimers.current.delete(id);
    };

    const clearHold = (id: number) => {
      clearEntrance(id);
      const timer = holdTimers.current.get(id);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        holdTimers.current.delete(id);
      }
      holdRemaining.current.delete(id);
      holdStartedAt.current.delete(id);
      pauseReasons.current.delete(id);
    };

    const clearExit = (id: number) => {
      const timer = exitTimers.current.get(id);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        exitTimers.current.delete(id);
      }
    };

    const remove = (id: number) => {
      clearHold(id);
      clearExit(id);
      const list = listRef.current;
      if (!list.some((toast) => toast.id === id)) return;
      commit(list.filter((toast) => toast.id !== id));
    };

    const startHold = (id: number, remaining: number) => {
      const timer = holdTimers.current.get(id);
      if (timer !== undefined) window.clearTimeout(timer);
      holdTimers.current.delete(id);
      if (persistentRef.current) return;
      holdRemaining.current.set(id, remaining);
      if (pauseReasons.current.get(id)?.size) return;
      holdStartedAt.current.set(id, performance.now());
      const next = window.setTimeout(() => {
        holdTimers.current.delete(id);
        holdStartedAt.current.delete(id);
        beginExit(id);
      }, remaining);
      holdTimers.current.set(id, next);
    };

    const finishEntrance = (id: number) => {
      if (!enterTimers.current.has(id)) return;
      clearEntrance(id);
      startHold(id, holdMs);
    };

    const pauseHold = (id: number, reason: string) => {
      const toast = listRef.current.find((entry) => entry.id === id);
      if (!toast || toast.exiting || persistentRef.current) return;
      const reasons = pauseReasons.current.get(id) ?? new Set<string>();
      if (reasons.has(reason)) return;
      reasons.add(reason);
      pauseReasons.current.set(id, reasons);

      const timer = holdTimers.current.get(id);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        holdTimers.current.delete(id);
        const startedAt = holdStartedAt.current.get(id);
        if (startedAt !== undefined) {
          const remaining = holdRemaining.current.get(id) ?? holdMs;
          holdRemaining.current.set(id, Math.max(0, remaining - (performance.now() - startedAt)));
          holdStartedAt.current.delete(id);
        }
      }
    };

    const resumeHold = (id: number, reason: string) => {
      const reasons = pauseReasons.current.get(id);
      if (!reasons?.delete(reason)) return;
      if (reasons.size > 0) return;
      const toast = listRef.current.find((entry) => entry.id === id);
      if (!toast || toast.exiting || persistentRef.current) return;
      const remaining = holdRemaining.current.get(id);
      if (remaining === undefined) return;
      startHold(id, remaining);
    };

    const beginExit = (id: number) => {
      const list = listRef.current;
      const toast = list.find((entry) => entry.id === id);
      if (!toast || toast.exiting) return;
      clearHold(id);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        // Direct final state, no animation at all.
        remove(id);
        return;
      }

      // Snapshot the text first: whatever the owner does to its data after
      // this point cannot empty the row while it flies out.
      commit(
        list.map((entry) =>
          entry.id === id
            ? { ...entry, exiting: true, snapshot: entry.message }
            : entry,
        ),
      );

      // The animationend handler unmounts normally; this timer is only a
      // safety net for environments that never fire animation events.
      const fallback = window.setTimeout(() => remove(id), exitMs + 400);
      exitTimers.current.set(id, fallback);
    };

    const push = (message: string, kind: ToastKind = "success") => {
      const text = message.trim();
      if (!text) return;

      const list = listRef.current;
      if (list.length >= max) return;
      if (list.some((toast) => toast.message === text)) return;

      const used = new Set(list.map((toast) => toast.slot));
      let slot = 0;
      while (used.has(slot) && slot < max) slot += 1;
      if (!closeGapsRef.current && slot >= max) return;

      const id = nextId.current;
      nextId.current += 1;
      commit([
        ...list,
        { id, message: text, snapshot: null, kind, slot, exiting: false },
      ]);
      pauseReasons.current.set(id, new Set());
      if (persistentRef.current) return;
      if (enterMs <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        startHold(id, holdMs);
      } else {
        // Start the full hold after the slide, even if focus arrived mid-entry.
        const fallback = window.setTimeout(() => finishEntrance(id), enterMs + 400);
        enterTimers.current.set(id, fallback);
      }
    };

    useImperativeHandle(ref, () => ({ push }));

    useEffect(() => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      const settle = () => {
        if (!media.matches) return;
        enterTimers.current.forEach((_, id) => finishEntrance(id));
        exitTimers.current.forEach((_, id) => remove(id));
      };
      media.addEventListener("change", settle);
      return () => media.removeEventListener("change", settle);
    }, [holdMs]);

    useEffect(() => {
      return () => {
        enterTimers.current.forEach((timer) => window.clearTimeout(timer));
        enterTimers.current.clear();
        holdTimers.current.forEach((timer) => window.clearTimeout(timer));
        holdTimers.current.clear();
        exitTimers.current.forEach((timer) => window.clearTimeout(timer));
        exitTimers.current.clear();
        holdRemaining.current.clear();
        holdStartedAt.current.clear();
        pauseReasons.current.clear();
      };
    }, []);

    return (
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
      >
        <style>{STYLES}</style>
        {toasts.map((toast) => {
          const vars: CSSVarStyle = {
            "--toast-travel": `${travel}px`,
            "--toast-enter-duration": `${enterMs}ms`,
            "--toast-exit-duration": `${exitMs}ms`,
            "--toast-shift-duration": `${TOAST_EXIT.gapShiftMs}ms`,
            "--toast-shift-ease": TOAST_EXIT.gapEase,
          };
          const error = toast.kind === "error";
          return (
            <div
              key={toast.id}
              className="toast-exit-slot"
              data-close-gaps={closeGaps ? "true" : "false"}
              style={{
                ...vars,
                right: T.inset,
                bottom: T.inset,
                width: T.width,
                maxWidth: `calc(100% - ${T.inset * 2}px)`,
                transform: `translateY(${-toast.slot * PITCH}px)`,
              }}
            >
              <div
                role={error ? "alert" : "status"}
                data-toast={toast.kind}
                data-exiting={toast.exiting ? "true" : "false"}
                className={`toast-exit-item pointer-events-auto flex w-full items-center gap-2.5 border shadow-[0_12px_28px_rgba(0,0,0,0.35)] stage-light:shadow-sm ${
                  error
                    ? "border-[#ff8b7a]/25 bg-[#1a1213]/95 stage-light:border-red-200 stage-light:bg-red-50"
                    : "border-[#c9f45a]/25 bg-[#12151a]/95 stage-light:border-line stage-light:bg-surface"
                }`}
                style={{
                  height: T.height,
                  borderRadius: T.radius,
                  paddingInline: T.paddingX,
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") pauseHold(toast.id, "hover");
                }}
                onPointerCancel={() => resumeHold(toast.id, "hover")}
                onPointerLeave={() => resumeHold(toast.id, "hover")}
                onFocus={(event) => {
                  if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
                  pauseHold(toast.id, "focus");
                }}
                onBlur={(event) => {
                  if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
                  resumeHold(toast.id, "focus");
                }}
                onAnimationEnd={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.animationName === "toast-exit-in") finishEntrance(toast.id);
                  if (event.animationName === "toast-exit-out") remove(toast.id);
                }}
              >
                <ToastIcon kind={toast.kind} />
                <p
                  className="min-w-0 flex-1 truncate text-[#edeef0] stage-light:text-ink"
                  style={{ fontSize: T.titleSize }}
                >
                  {toast.snapshot ?? toast.message}
                </p>
                <button
                  type="button"
                  aria-label={closeLabel}
                  disabled={toast.exiting}
                  tabIndex={toast.exiting ? -1 : undefined}
                  onClick={() => beginExit(toast.id)}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[#c5c8ce]! transition-colors hover:bg-white/10! hover:text-white! stage-light:text-muted! stage-light:hover:bg-surface-3! stage-light:hover:text-ink! disabled:pointer-events-none"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3 w-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    aria-hidden
                  >
                    <path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  },
);
