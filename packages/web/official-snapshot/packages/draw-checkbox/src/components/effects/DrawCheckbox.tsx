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
        style={{ background: "var(--color-surface)", border: "1px solid var(--color-line)", padding: "18px 20px", boxShadow: "0 6px 16px -10px #0004" }}
        aria-label={zh ? "完成设计评审" : "Finish design review"}
        className={`inline-flex w-full items-center gap-4 rounded-[16px] px-2 py-1 text-sm ${focusRing}`}
        onClick={toggle}
      >
        <span
          ref={box}
          className="grid shrink-0 place-items-center rounded-[8px] border-2"
          style={{
            width: size,
            height: size,
            borderColor: checked ? "#128063" : "var(--color-muted)",
            backgroundColor: checked ? "#128063" : "transparent",
            transition: `background-color ${reduced ? 0 : drawMs}ms ease ${checked || reduced ? 0 : drawMs}ms, border-color ${reduced ? 0 : drawMs}ms ease`,
          }}
        >
          <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 36 36" aria-hidden>
            <path
              d="M8 18.5 15.2 25.5 28 10.5"
              fill="none"
              stroke="white"
              strokeWidth="3"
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
        <span className="text-left">
          <span className="block font-semibold" style={{ textDecoration: checked ? "line-through" : "none", opacity: checked ? .6 : 1 }}>{zh ? "完成设计评审" : "Finish design review"}</span>
          <span className="mt-0.5 block text-[11px] text-muted" aria-live="polite">
            {checked ? (zh ? "已完成" : "Done") : zh ? "待办" : "To do"}
          </span>
        </span>
      </button>
    </div>
  );
}
