"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, Icon } from "./motion-kit";
import { controlSurface } from "./control-surfaces";

type Props = { zh: boolean; threshold: number; height: number; snapMs: number };
const TRAVEL = 96;
const ICON_SPACE = 32 + 10;

export function SwipeToDelete({ zh, threshold, height, snapMs }: Props) {
  const reduced = useReducedMotion();
  const initial = zh ? ["设计评审邀请", "发票待查收", "周报已生成"] : ["Design review invite", "Invoice to check", "Weekly report ready"];
  const [items, setItems] = useState([0, 1, 2]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [removing, setRemoving] = useState<number | null>(null);
  const gesture = useRef({ startX: 0, startOffset: 0, previousOpen: null as number | null, moved: false });
  const deleteButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const focusTarget = useRef<{ index: number } | { end: true } | null>(null);
  useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer);
    },
    [],
  );
  useEffect(() => {
    if (!focusTarget.current) return;
    const target = focusTarget.current;
    focusTarget.current = null;
    if ("end" in target) endRef.current?.focus();
    else deleteButtons.current[target.index]?.focus();
  }, [items.length]);
  const remove = (index: number) => {
    if (removing !== null) return;
    setOpenId(null);
    setRemoving(index);
    const nextExists = items.some((_, at) => at !== index && at !== removing);
    const nextIndex = items.findIndex((_, at) => at > index && at !== removing);
    focusTarget.current = nextExists && nextIndex >= 0 ? { index: nextIndex - 1 } : { end: true };
    const timer = window.setTimeout(() => {
      setRemoving(null);
      setItems((current) => {
        const next = current.filter((_, at) => at !== index);
        if (next.length === 0) focusTarget.current = { end: true };
        return next;
      });
    }, reduced ? 0 : snapMs);
    timers.current.push(timer);
  };
  return (
    <div className="w-full">
      <div className="flex flex-col">
        {items.map((id, index) => {
          const item = initial[id];
          const offset = dragId === index ? dragOffset : openId === index ? TRAVEL : 0;
          const gone = removing === index;
          const slide = dragId === index || reduced ? "none" : `transform ${snapMs}ms cubic-bezier(.22,1,.36,1)`;
          return (
            <div
              key={id}
              className="relative overflow-hidden rounded-[14px]"
              style={{
                ...controlSurface,
                marginBottom: gone || index === items.length - 1 ? 0 : 5,
                height: gone ? 0 : height,
                opacity: gone ? 0 : 1,
                transition: reduced ? "none" : `height ${snapMs}ms ease, opacity ${snapMs}ms ease, margin-bottom ${snapMs}ms ease`,
              }}
            >
              <button
                ref={(node) => {
                  deleteButtons.current[index] = node;
                }}
                type="button"
                tabIndex={gone ? -1 : 0}
                style={{
                  background: "light-dark(#bd2838, #4a3133)",
                  // Keep the action tabbable, but hide its edges behind the closed row.
                  opacity: offset || gone ? 1 : 0,
                  transition: offset || gone || reduced ? "none" : `opacity 0ms ${snapMs}ms`,
                  color: "light-dark(#fff, #ffb5ac)",
                  fontSize: 13,
                  width: TRAVEL,
                  outlineOffset: -4,
                }}
                aria-label={`${zh ? "删除" : "Delete"} ${item}`}
                className={`absolute inset-y-0 right-0 flex items-center justify-center gap-1 font-medium ${focusRing}`}
                onFocus={() => {
                  if (openId !== index) setOpenId(index);
                }}
                onClick={() => remove(index)}
              >
                <Icon name="trash" size={14} />
                {zh ? "删除" : "Delete"}
              </button>
              <div
                role="group"
                aria-label={item}
                tabIndex={0}
                className="relative flex h-full touch-pan-y select-none items-center justify-between gap-2 px-4"
                style={{
                  background: controlSurface.backgroundColor,
                  outlineOffset: -4,
                  transform: `translateX(${-offset}px)`,
                  transition: slide,
                }}
                onPointerDown={(event) => {
                  if (removing !== null) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  const startOffset = openId === index ? TRAVEL : 0;
                  gesture.current = { startX: event.clientX, startOffset, previousOpen: openId, moved: false };
                  setDragId(index);
                  setDragOffset(startOffset);
                }}
                onPointerMove={(event) => {
                  if (dragId !== index) return;
                  const dx = (gesture.current.startX - event.clientX) * event.currentTarget.offsetWidth / event.currentTarget.getBoundingClientRect().width;
                  gesture.current.moved = gesture.current.moved || Math.abs(dx) > 3;
                  setDragOffset(clamp(gesture.current.startOffset + dx, 0, TRAVEL));
                }}
                onPointerUp={(event) => {
                  if (dragId !== index) return;
                  const dx = (gesture.current.startX - event.clientX) * event.currentTarget.offsetWidth / event.currentTarget.getBoundingClientRect().width;
                  const finalOffset = clamp(gesture.current.startOffset + dx, 0, TRAVEL);
                  const moved = gesture.current.moved;
                  setDragId(null);
                  setOpenId(moved && finalOffset >= (TRAVEL * threshold) / 100 ? index : null);
                }}
                onPointerCancel={() => {
                  if (dragId !== index) return;
                  setDragId(null);
                  setOpenId(gesture.current.previousOpen);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && (dragId === index || openId === index)) {
                    setOpenId(dragId === index ? gesture.current.previousOpen : null);
                    setDragId(null);
                  }
                }}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2.5 text-xs">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px]" style={{ background: ["#d9c9ff","#a9e9ce","#ffce9b"][id] }}>
                    <svg width="19" height="19" viewBox="0 0 24 24" stroke="#252535" strokeWidth="1.8" fill="none" strokeLinejoin="round">
                      <path d={["M3 5h18v16H3ZM3 10h18M8 2v6m8-6v6","M5 2h14v20l-4-2-3 2-3-2-4 2ZM8 8h8m-8 5h6","M3 19h18M6 16v-5m6 5V4m6 12V8"][id]}/>
                    </svg>
                  </span>
                  <span
                    className="min-w-0 font-medium"
                    style={{
                      maxWidth: `calc(100% - ${TRAVEL}px)`,
                      transform: `translateX(${offset * (1 - ICON_SPACE / TRAVEL)}px)`,
                      transition: slide,
                    }}
                  >
                    {item}
                  </span>
                </span>
                <span aria-hidden className="absolute right-4 text-muted" style={{ opacity: 1 - offset / TRAVEL }}>‹</span>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <p className="px-4 py-6 text-center text-xs text-muted">{zh ? "列表已清空" : "All clear"}</p>
        )}
      </div>
      <div
        ref={endRef}
        tabIndex={-1}
        aria-label={zh ? "列表末尾" : "End of list"}
        className={`mt-1 text-center text-[11px] text-muted ${focusRing}`}
      >
        {items.length > 0 && (zh ? "向左滑动删除" : "Swipe left to delete")}
      </div>
    </div>
  );
}
