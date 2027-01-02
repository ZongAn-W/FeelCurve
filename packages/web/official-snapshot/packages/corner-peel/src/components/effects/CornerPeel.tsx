"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; corner: number; peel: number; springMs: number };

export function CornerPeel({ zh, corner, peel, springMs }: Props) {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [fold, setFold] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, y: 0, active: false });
  const folded = clamp(fold, 0, peel);
  const cut = 32 + folded * 0.7;
  const projected = (clientX: number, clientY: number) =>
    clamp((-(clientX - drag.current.x) - (clientY - drag.current.y)) / Math.SQRT2, 0, peel);
  const flip = () => {
    setFlipped((value) => !value);
    setFold(0);
  };
  return (
    <div className="flex w-full flex-col items-center">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? (zh ? "贴纸背面，按 Enter 或空格翻回正面" : "Sticker back. Press Enter or Space to return to the front") : zh ? "贴纸正面，按 Enter 或空格翻到背面" : "Sticker front. Press Enter or Space to flip to the back"}
        className={`relative w-full max-w-[300px] touch-none select-none rounded-2xl outline-none ${focusRing}`}
        style={{ height: 180, perspective: 900 }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            flip();
          }
          if (event.key === "Escape" && dragging) {
            drag.current.active = false;
            setDragging(false);
            setFold(0);
          }
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${flipped ? 180 : 0}deg)`,
            transition: reduced ? "none" : `transform ${springMs}ms cubic-bezier(.22,1.1,.36,1)`,
          }}
        >
          <div
            aria-hidden={flipped}
            className="absolute inset-0 overflow-hidden rounded-2xl border border-line bg-[#ffd075] text-[#472610]"
            style={{
              backfaceVisibility: "hidden",
              clipPath: cut > 0 && !flipped ? `polygon(0 0, 100% 0, 100% calc(100% - ${cut}px), calc(100% - ${cut}px) 100%, 0 100%)` : undefined,
              transition: reduced || dragging ? "none" : `clip-path ${springMs}ms ease`,
            }}
          >
            <svg className="absolute -right-5 -top-6 size-40" viewBox="0 0 150 150" aria-hidden>
              {Array.from({ length: 16 }, (_, i) => (
                <ellipse key={i} cx="75" cy="34" rx="10" ry="30" fill="#ed603f" transform={`rotate(${i * 22.5} 75 75)`}/>
              ))}
              <circle cx="75" cy="75" r="33" fill="#fff2b3"/>
              <path stroke="#472610" strokeWidth="4" strokeLinecap="round" d="M65 64v7m20-7v7M59 81q16 20 32 0" fill="none"/>
            </svg>
            <div className="relative flex h-full flex-col justify-between p-5">
              <strong style={{ width: zh ? "2.4em" : "4em" }} className="text-[23px] leading-tight">{zh ? "春日市集" : "Spring Fair"}</strong>
              <span className="text-xs font-medium">{zh ? "拖动右下角" : "Peel the corner"} ↘</span>
            </div>
          </div>
          <div
            aria-hidden={!flipped}
            className="absolute inset-0 overflow-hidden rounded-2xl border border-line bg-surface p-4 text-ink"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <p className="text-[11px] font-medium text-indigo-500">{zh ? "背面" : "BACK"}</p>
            <p className="mt-3 text-lg font-semibold">{zh ? "入场与使用说明" : "Entry and usage notes"}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {zh ? "请在开场前 15 分钟到达入口，出示这张票即可入场。" : "Show this ticket at the entrance 15 minutes before the fair opens."}
            </p>
          </div>
        </div>
        {!flipped && (
          <div
            role="presentation"
            className="absolute inset-0 overflow-hidden rounded-2xl"
            style={{
              clipPath: `polygon(calc(100% - ${cut}px) calc(100% - ${cut}px),100% calc(100% - ${cut}px), calc(100% - ${cut}px) 100%)`,
              background: `linear-gradient(135deg, #e99750, #fff5bb ${cut * .52}px, #d28943) bottom right / ${cut}px ${cut}px no-repeat`,
              transition: reduced || dragging ? "none" : `clip-path ${springMs}ms ease, background-size ${springMs}ms ease`,
              pointerEvents: "none",
            }}
          />
        )}
        {!flipped && (
          <div
            aria-hidden
            className="absolute bottom-0 right-0 cursor-grab touch-none"
            style={{ width: corner, height: corner }}
            onPointerDown={(event) => {
              event.stopPropagation();
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { x: event.clientX, y: event.clientY, active: true };
              setDragging(true);
              setFold(0);
            }}
            onPointerMove={(event) => {
              if (!drag.current.active) return;
              setFold(projected(event.clientX, event.clientY));
            }}
            onPointerUp={(event) => {
              if (!drag.current.active) return;
              drag.current.active = false;
              setDragging(false);
              const finalValue = projected(event.clientX, event.clientY);
              if (finalValue > peel / 2) setFlipped(true);
              setFold(0);
            }}
            onPointerCancel={() => {
              drag.current.active = false;
              setDragging(false);
              setFold(0);
            }}
          />
        )}
      </div>
    </div>
  );
}
