"use client";

import { controlSurface } from "./control-surfaces";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; thickness: number; duration: number; offset: number };

export function MovingUnderlineLinks({ zh, thickness, duration, offset }: Props) {
  const reduced = useReducedMotion();
  const labels = zh ? ["产品", "方案", "资源"] : ["Product", "Plans", "Docs"];
  const [shown, setShown] = useState(0);
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(316);
  const [line, setLine] = useState({ left: 0, width: 0 });
  const row = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const focused = useRef<number | null>(null);
  const hovered = useRef(false);
  useEffect(() => {
    const node = row.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const node = buttons.current[shown];
    if (node) setLine({ left: node.offsetLeft, width: node.offsetWidth });
  }, [shown, width, zh]);
  return (
    <div className="w-full rounded-[14px] px-4 py-3" style={{ ...controlSurface, borderRadius: 18 }}>
      <div
        ref={row}
        className="relative w-full"
        style={{ height: 40 + offset + thickness + 4 }}
        onPointerEnter={() => {
          hovered.current = true;
        }}
        onPointerLeave={() => {
          hovered.current = false;
          setShown(focused.current !== null ? focused.current : active);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            focused.current = null;
            if (!hovered.current) setShown(active);
          }
        }}
      >
        <div className="flex h-10 w-full items-center justify-between">
          {labels.map((label, index) => (
            <button
              key={label}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              type="button"
              className={`h-10 rounded-lg text-sm font-medium ${shown === index ? "text-ink" : "text-muted"} ${focusRing}`}
              aria-pressed={active === index}
              style={{ fontSize: 15, fontWeight: 600, color: shown === index ? "var(--color-ink)" : "var(--color-muted)" }}
              onPointerEnter={() => setShown(index)}
              onFocus={() => {
                focused.current = index;
                setShown(index);
              }}
              onClick={() => {
                setActive(index);
                setShown(index);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span
          aria-hidden
          className="absolute rounded-full bg-[#ec6541]"
          style={{
            left: line.left,
            width: line.width,
            height: thickness,
            top: 27 + offset,
            transition: reduced ? "none" : `left ${duration}ms ease, width ${duration}ms ease`,
          }}
        />
      </div>
    </div>
  );
}
