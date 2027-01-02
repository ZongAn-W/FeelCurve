"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";
import { controlSurface } from "./control-surfaces";

type Props = { zh: boolean; duration: number; segments: number; height: number };

export function SegmentedSlider({ zh, duration, segments, height }: Props) {
  const reduced = useReducedMotion();
  const levels = zh ? ["省流", "均衡", "高清", "超清", "极致"] : ["Eco", "Balanced", "HD", "Ultra", "Max"];
  const [value, setValue] = useState(1);
  const [drag, setDrag] = useState<number | null>(null);
  const [width, setWidth] = useState(316);
  const track = useRef<HTMLDivElement>(null);
  const gesture = useRef({ startX: 0, origin: 0, moved: false });
  const safeValue = Math.min(value, segments - 1);
  const slot = width / segments;
  const knobWidth = Math.max(16, slot - 4);
  const shown = drag === null ? safeValue : Math.round(clamp(drag, 0, segments - 1));
  const x = (clamp(drag ?? safeValue, 0, segments - 1) + 0.5) * slot - knobWidth / 2;
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (value > segments - 1) setValue(segments - 1);
  }, [segments, value]);
  const finish = (clientX: number, cancelled: boolean) => {
    if (drag === null) return;
    const dx = clientX - gesture.current.startX;
    if (cancelled || Math.abs(dx) < 4) {
      setDrag(null);
      return;
    }
    const next = clamp(Math.round(gesture.current.origin + dx / slot), 0, segments - 1);
    setValue(next);
    setDrag(null);
  };
  return (
    <div className="w-full py-4">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="text-muted">{zh ? "画质档位" : "Quality level"}</span>
        <span className="font-medium text-ink">{levels[shown]} · {shown + 1}/{segments}</span>
      </div>
      <div ref={track} className="relative w-full rounded-[14px]" style={{ ...controlSurface, height: height + 6 }}>
        <div aria-hidden className="absolute inset-0 flex">
          {Array.from({ length: segments }, (_, index) => (
            <span key={index} className="flex flex-1 items-center justify-center gap-0.5">
              {Array.from({ length: index + 1 }, (_, bar) => (
                <span key={bar} className="w-1 rounded-sm bg-muted" style={{ height: 6 + bar * 3 }} />
              ))}
            </span>
          ))}
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={zh ? "画质档位" : "Quality level"}
          aria-valuemin={0}
          aria-valuemax={segments - 1}
          aria-valuenow={drag === null ? safeValue : clamp(Math.round(drag), 0, segments - 1)}
          aria-valuetext={levels[shown]}
          className={`absolute top-[3px] rounded-[11px] ${drag !== null ? "cursor-grabbing" : "cursor-grab"} ${focusRing}`}
          style={{
            width: knobWidth,
            height,
            left: 0,
            background: "light-dark(#147061, #71d9bb)",
            color: "light-dark(#fff, #103a32)",
            transform: `translateX(${x}px)`,
            transition: drag !== null || reduced ? "none" : `transform ${duration}ms cubic-bezier(.22,1.25,.36,1)`,
            touchAction: "none",
          }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            gesture.current = { startX: event.clientX, origin: safeValue, moved: false };
            setDrag(safeValue);
          }}
          onPointerMove={(event) => {
            if (drag === null) return;
            const dx = event.clientX - gesture.current.startX;
            gesture.current.moved = gesture.current.moved || Math.abs(dx) >= 4;
            setDrag(clamp(gesture.current.origin + dx / slot, 0, segments - 1));
          }}
          onPointerUp={(event) => finish(event.clientX, false)}
          onPointerCancel={(event) => finish(event.clientX, true)}
          onKeyDown={(event) => {
            let next = safeValue;
            if (event.key === "ArrowRight") next = safeValue + 1;
            else if (event.key === "ArrowLeft") next = safeValue - 1;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = segments - 1;
            else if (event.key === "Escape") {
              setDrag(null);
              return;
            } else return;
            event.preventDefault();
            setDrag(null);
            setValue(clamp(next, 0, segments - 1));
          }}
        >
          <span className="flex size-full items-center justify-center gap-0.5" aria-hidden>
            {Array.from({ length: shown + 1 }, (_, bar) => (
              <span key={bar} className="w-1 rounded-sm bg-current" style={{ height: 6 + bar * 3 }} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
