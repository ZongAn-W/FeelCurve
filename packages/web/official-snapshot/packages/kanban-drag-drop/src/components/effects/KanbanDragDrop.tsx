"use client";
import { controlSurface } from "./control-surfaces";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, panel, accent, clamp, useDrag } from "./interaction-tools";

export function KanbanDragDrop({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [column, setColumn] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const span = () => (board.current?.clientWidth ?? 260) / 2;
  const target = (x: number) => Number(column * span() + span() / 2 + x >= span());
  const { offset, handlers } = useDrag((x, _y, canceled) => {
    if (!canceled) setColumn(target(x));
  });
  const labels = zh ? ["待办", "完成"] : ["To do", "Done"];
  return (
    <div
      ref={board}
      style={{ ...panel, ...controlSurface, ...row, gap: 0, width: "100%", height: 124 }}
    >
      {labels.map((name, i) => (
        <div key={name} style={{ width: "50%", padding: 8, textAlign: "center" }}>
          {name}
          <div
            style={{
              height: 60,
              marginTop: 8,
              background: "light-dark(#eceef2, #414249)",
              border:
                column === i && !offset
                  ? 0
                  : "2px dashed " + (offset && target(offset.x) === i ? accent : "#9098ad99"),
              borderRadius: 12,
            }}
          />
        </div>
      ))}
      <button
        type="button"
        {...handlers}
        aria-label={(zh ? "移动任务" : "Move task") + " · " + labels[column]}
        onClick={(e) => {
          if (!e.detail) setColumn(1 - column);
        }}
        style={{
          ...handlers.style,
          position: "absolute",
          top: "calc(50% - 16px)",
          width: "calc(50% - 16px)",
          height: 58,
          left: "calc(" + column * 50 + "% + 8px)",
          transform: offset
            ? "translate(" +
              clamp(offset.x, -column * span(), (1 - column) * span()) +
              "px,-" +
              lift +
              "px)"
            : "none",
          transition: offset ? "none" : "left " + ms + "ms,transform " + ms + "ms",
          background: accent,
          color: "white",
          borderRadius: 10,
        }}
      >
        ⠿ {zh ? "审稿" : "Review"}
      </button>
    </div>
  );
}
