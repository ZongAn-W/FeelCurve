"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; openMs: number; blur: number; spread: number };

export function GooeyMenu({ zh, openMs, blur, spread }: Props) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const main = useRef<HTMLButtonElement>(null);
  const filter = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [choice, setChoice] = useState<number | null>(null);
  useEffect(() => {
    if (!open) return;
    const node = main.current;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        node?.focus();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  const actions = [
    { icon: <Icon name="copy" size={20} />, label: zh ? "复制" : "Copy" },
    { icon: <Icon name="upload" size={20} />, label: zh ? "分享" : "Share" },
    { icon: (
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/>
      </svg>
    ), label: zh ? "收藏" : "Save" },
  ];
  // Reserve a button radius before applying spread so small settings remain tappable.
  const side = 34 + spread * .6;
  const rise = 22 + spread * .4;
  const positions = [[-side, -rise], [0, -44 - spread * .62], [side, -rise]];
  const movement = (i: number) => ({
    transform: open
      ? `translate(${positions[i][0]}px, ${positions[i][1]}px) scale(1)`
      : "translate(0px, 0px) scale(.45)",
    transition: reduced ? "none" : `transform ${openMs}ms cubic-bezier(.35,.02,.2,1.12)`,
  });
  const mainLabel = open ? (zh ? "收起菜单" : "Close menu") : (zh ? "展开菜单" : "Open menu");
  return (
    <div className="relative flex h-[186px] w-full items-end justify-center pb-[46px]">
      <svg aria-hidden width="0" height="0" className="absolute">
        <defs>
          <filter id={filter} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={blur} />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
        </defs>
      </svg>
      <div className="pointer-events-none absolute inset-0" aria-hidden style={{ filter: `url(#${filter})` }}>
        <span className="absolute bottom-[46px] left-1/2 -ml-[26px] size-[52px] rounded-full bg-[#7145dc]" />
        {actions.map((_, i) => (
          <span key={i} className="absolute bottom-[50px] left-1/2 -ml-[22px] size-11 rounded-full bg-[#7145dc]" style={movement(i)} />
        ))}
      </div>
      <button
        ref={main}
        type="button"
        aria-expanded={open}
        aria-label={mainLabel}
        className={`relative z-10 grid size-[52px] place-items-center rounded-full ${focusRing}`}
        style={{
          background: "radial-gradient(ellipse at 32% 10%, #be9dff, #8254ef 53%, #552cc2)",
          color: "#fff",
          boxShadow: "inset 0 2px 2px #ffffff66, inset 0 -3px 5px #3b0f9780, 0 6px 18px -6px #8254ef99",
        }}
        onClick={() => { setChoice(null); setOpen((value) => !value); }}
      >
        <span style={{ transform: open ? "rotate(135deg)" : "rotate(0)", transition: reduced ? "none" : `transform ${openMs}ms ease` }}>
          <Icon name="plus" size={27} />
        </span>
      </button>
      {actions.map((action, i) => (
        <button
          key={i}
          type="button"
          tabIndex={open ? 0 : -1}
          aria-label={action.label}
          aria-hidden={!open}
          className={`absolute bottom-[50px] left-1/2 -ml-[22px] grid size-11 place-items-center rounded-full ${focusRing}`}
          style={{
            ...movement(i),
            pointerEvents: open ? "auto" : "none",
            background: choice === i ? "#efe9ff" : "#7145dc",
            color: choice === i ? "#492592" : "white",
          }}
          onClick={() => setChoice(i)}
        >
          {choice === i ? <Icon name="check" /> : action.icon}
        </button>
      ))}
      <span className="absolute bottom-[14px] text-xs text-muted" aria-live="polite">
        {open && choice !== null ? `${actions[choice].label} ✓` : mainLabel}
      </span>
    </div>
  );
}
