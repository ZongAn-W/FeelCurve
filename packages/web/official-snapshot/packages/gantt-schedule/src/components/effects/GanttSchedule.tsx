"use client";
import { plainSurface as surface, controlWell as inset } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useRef, useState } from "react";
import { clamp } from "./interaction-tools";
import { Action, hint, spreadRow, Stroke, ease } from "./motion-controls";

const lengths = [2, 3, 2];
export function GanttSchedule({
  zh,
  radius,
  duration,
  lift = 3,
  trail = 25,
}: {
  zh: boolean;
  radius: number;
  duration: number;
  lift?: number;
  trail?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [selected, select] = useState(0);
  const [starts, set] = useState([0, 1, 3]);
  const [previous, remember] = useState<number | null>(null);
  const drag = useRef<{ id: number; x: number; step: number; start: number; index: number } | null>(
    null,
  );
  const [moving, move] = useState(false);
  const tasks = zh ? ["构思", "绘制", "交付"] : ["Plan", "Draw", "Ship"];
  function change(i: number, start: number) {
    const target = clamp(start, 0, 5 - lengths[i]);
    if (target === starts[i]) return;
    remember(drag.current?.start ?? starts[i]);
    set((old) => old.map((v, j) => (i === j ? target : v)));
  }
  function finish(cancel: boolean) {
    const d = drag.current;
    if (!d) return;
    if (cancel) {
      set((old) => old.map((v, j) => (j === d.index ? d.start : v)));
      remember(null);
    }
    drag.current = null;
    move(false);
  }
  return (
    <div
      style={surface}
      onKeyDown={(e) => {
        if (e.key === "Escape") finish(true);
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5,1fr)",
          ...hint,
          textAlign: "center",
        }}
      >
        {[1, 2, 3, 4, 5].map((d) => (
          <span key={d}>0{d}</span>
        ))}
      </div>
      <div
        style={{
          background: `repeating-linear-gradient(90deg,var(--color-line) 0 1px,transparent 1px 20%)`,
          margin: "6px 0 9px",
          paddingBlock: 2,
        }}
      >
        {starts.map((start, i) => {
          const active = selected === i;
          const width = lengths[i] * 20 + "%";
          const color = ["#4265cb", "#097e73", "#b65125"][i];
          const time = moving && active ? 0 : ms;
          return (
            <div key={i} style={{ position: "relative", height: 34 }}>
              {active && previous !== null && previous !== start && (
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    width,
                    top: 2,
                    height: 28,
                    left: previous * 20 + "%",
                    borderRadius: radius,
                    background: color,
                    opacity: trail / 100,
                  }}
                />
              )}
              <Action
                aria-pressed={active}
                aria-label={tasks[i] + " " + (start + 1) + "–" + (start + lengths[i])}
                onClick={() => {
                  if (!active) remember(null);
                  select(i);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.preventDefault();
                    if (!active) remember(null);
                    select(i);
                    change(i, start + (e.key === "ArrowLeft" ? -1 : 1));
                  }
                }}
                onPointerDown={(e) => {
                  if (!e.isPrimary || e.button !== 0 || drag.current) return;
                  select(i);
                  remember(null);
                  drag.current = {
                    id: e.pointerId,
                    index: i,
                    x: e.clientX,
                    step: e.currentTarget.parentElement!.getBoundingClientRect().width / 5,
                    start,
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                  move(true);
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (d?.id === e.pointerId)
                    change(i, d.start + Math.round((e.clientX - d.x) / d.step));
                }}
                onPointerUp={(e) => {
                  const d = drag.current;
                  if (d?.id !== e.pointerId) return;
                  change(i, d.start + Math.round((e.clientX - d.x) / d.step));
                  finish(false);
                }}
                onPointerCancel={(e) => {
                  if (drag.current?.id === e.pointerId) finish(true);
                }}
                onLostPointerCapture={(e) => {
                  if (drag.current?.id === e.pointerId) finish(true);
                }}
                style={{
                  width,
                  position: "absolute",
                  top: 2,
                  left: start * 20 + "%",
                  minHeight: 28,
                  padding: 3,
                  borderRadius: radius,
                  background: color,
                  color: "white",
                  touchAction: "pan-y",
                  cursor: moving ? "grabbing" : "grab",
                  transform: `translateY(${active ? -lift : 0}px)`,
                  boxShadow: active ? `0 ${lift}px ${lift + 4}px ${color}44` : "none",
                  opacity: active ? 1 : 0.78,
                  transition: `left ${time}ms ${ease},transform ${time}ms,opacity ${time}ms`,
                }}
              >
                <Stroke size={12} d="M8 6v12M16 6v12" />
                {tasks[i]}
              </Action>
            </div>
          );
        })}
      </div>
      <div style={spreadRow}>
        <output style={{ fontSize: 13, fontWeight: 600 }}>
          {tasks[selected]} · 06/0{starts[selected] + 1} – 06/0
          {starts[selected] + lengths[selected]}
        </output>
        {[-1, 1].map((dir) => (
          <Action
            key={dir}
            style={{ padding: 7, background: inset }}
            aria-label={
              dir < 0 ? (zh ? "提前一天" : "One day earlier") : zh ? "推迟一天" : "One day later"
            }
            disabled={dir < 0 ? starts[selected] === 0 : starts[selected] + lengths[selected] === 5}
            onClick={() => change(selected, starts[selected] + dir)}
          >
            <Stroke d={dir < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
          </Action>
        ))}
      </div>
    </div>
  );
}
