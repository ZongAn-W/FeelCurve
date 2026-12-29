"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { clamp, focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; distance: number; springMs: number; height: number };

export function SlideToConfirm({ zh, distance, springMs, height }: Props) {
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(316);
  const [ratio, setRatio] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, ratio: 0, submitted: false });
  const knob = height - 8;
  const travel = Math.max(1, width - knob - 8);
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const settle = () => {
    setDragging(false);
    const passed = ratio >= distance / 100;
    if (passed && !drag.current.submitted) {
      drag.current.submitted = true;
      setConfirmed(true);
      setRatio(1);
    } else if (!passed) {
      setRatio(0);
    }
  };
  const reset = () => {
    setConfirmed(false);
    setRatio(0);
    drag.current.submitted = false;
  };
  const ms = reduced ? 0 : springMs;
  return (
    <div className="relative w-full py-9 text-center">
      <div
        ref={track}
        className="relative w-full touch-none overflow-hidden rounded-full bg-[#103e38] text-white"
        style={{ height }}
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#17645a]"
          style={{ width: 8 + ratio * travel + knob, transition: dragging ? "none" : `width ${ms}ms ease` }}
        />
        <span className="absolute inset-0 grid place-items-center text-sm font-medium" style={{ opacity: confirmed ? 1 : Math.max(0, 1 - ratio * 3) }} aria-live="polite">
          {confirmed ? (zh ? "已确认" : "Confirmed") : zh ? "滑动确认" : "Slide to confirm"}
        </span>
        <button
          type="button"
          role="slider"
          aria-label={zh ? "滑动确认手柄" : "Slide to confirm handle"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(ratio * 100)}
          className={`absolute top-1 left-1 grid place-items-center rounded-full bg-indigo-500 text-white shadow ${focusRing}`}
          style={{
            background: "#b3f4ce",
            color: "#103e38",
            width: knob,
            height: knob,
            transform: `translateX(${ratio * travel}px)`,
            transition: dragging ? "none" : `transform ${ms}ms cubic-bezier(.22,1.35,.36,1)`,
          }}
          onPointerDown={(event) => {
            if (confirmed) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, ratio, submitted: false };
            setDragging(true);
          }}
          onPointerMove={(event) => {
            if (!dragging) return;
            setRatio(clamp(drag.current.ratio + (event.clientX - drag.current.x) / travel, 0, 1));
          }}
          onPointerUp={() => { if (dragging) settle(); }}
          onPointerCancel={() => {
            if (!dragging) return;
            setDragging(false);
            setRatio(0);
            drag.current.submitted = false;
          }}
          onKeyDown={(event) => {
            if (!["End", "ArrowRight", "Home", "Escape"].includes(event.key)) return;
            event.preventDefault();
            setDragging(false);
            if (event.key === "Home" || (event.key === "Escape" && !confirmed)) {
              reset();
            } else if (event.key === "End" || event.key === "ArrowRight") {
              drag.current.submitted = true;
              setConfirmed(true);
              setRatio(1);
            }
          }}
        >
          {confirmed ? <Icon name="check" size={18} /> : <Icon name="arrow" size={18} />}
        </button>
      </div>
      {confirmed && (
        <button type="button" className={`absolute inset-x-0 bottom-0 mx-auto text-xs text-muted underline ${focusRing}`} onClick={reset}>
          {zh ? "重置" : "Reset"}
        </button>
      )}
    </div>
  );
}
