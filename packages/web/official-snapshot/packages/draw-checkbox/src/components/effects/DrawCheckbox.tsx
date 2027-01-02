"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; size: number; drawMs: number; bounce: number };

export function DrawCheckbox({ zh, size, drawMs, bounce }: Props) {
  const reduced = useReducedMotion();
  const [checked, setChecked] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const animation = useRef<Animation | null>(null);
  const accent = "light-dark(#08765c, #65dfb7)";
  const toggle = () => {
    const next = !checked;
    setChecked(next);
    if (reduced) return;
    animation.current?.cancel();
    animation.current = box.current?.animate(
      [
        { transform: "scale(1)" },
        { transform: `scale(${next ? bounce : Math.max(1, bounce * 0.94)})`, offset: 0.45 },
        { transform: "scale(1)" },
      ],
      { duration: Math.min(320, drawMs), easing: "cubic-bezier(.3,1.4,.5,1)" },
    ) ?? null;
  };
  return (
    <div className="flex w-full flex-col items-center gap-4 py-6">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        style={{
          padding: 17,
          backgroundColor: checked ? "light-dark(#e0f5ec, #203a34)" : "light-dark(#fff, #303137)",
          transition: reduced ? "none" : "background-color 180ms ease",
        }}
        aria-label={zh ? "完成设计评审" : "Finish design review"}
        className={`inline-flex w-full items-center gap-3.5 rounded-[18px] text-sm shadow-[0_8px_20px_#11182712] ${focusRing}`}
        onClick={toggle}
      >
        <span
          ref={box}
          className="grid shrink-0 place-items-center rounded-[10px]"
          style={{
            width: size,
            height: size,
            color: "light-dark(#fff, #103d33)",
            backgroundColor: checked ? accent : "light-dark(#e2e5eb, #16171b)",
            boxShadow: checked ? "none" : "inset 0 2px 4px light-dark(#1014230d, #09091444)",
            transition: reduced ? "none" : `background-color 160ms ease ${checked ? 0 : drawMs}ms`,
          }}
        >
          <svg width={size * 0.86} height={size * 0.86} viewBox="0 0 36 36" aria-hidden>
            <path
              d="M8 18.5 15.2 25.5 28 10.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={checked ? 0 : 1}
              style={{
                transition: reduced ? "none" : `stroke-dashoffset ${drawMs}ms ease`,
              }}
            />
          </svg>
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-left">
          <span className="relative font-semibold" style={{ opacity: checked ? 0.68 : 1 }}>
            {zh ? "完成设计评审" : "Finish design review"}
            <span
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-px origin-left bg-current"
              style={{
                transform: `scaleX(${checked ? 1 : 0})`,
                transition: reduced ? "none" : `transform ${drawMs * 0.6}ms ease ${checked ? drawMs * 0.4 : 0}ms`,
              }}
            />
          </span>
          <span className="text-xs text-muted" style={{ color: checked ? accent : undefined }} aria-live="polite">
            {checked ? (zh ? "已完成" : "Done") : zh ? "待办" : "To do"}
          </span>
        </span>
      </button>
    </div>
  );
}
