"use client";
import { plainSurface as surface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { spreadRow, blue, tone, ease } from "./motion-controls";

const rangeDays = Array.from({ length: 14 }, (_, i) => (i < 7 ? 25 + i : i - 6));
export function DateRangePicker({
  zh,
  radius,
  duration,
  compact,
}: {
  zh: boolean;
  radius: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [[start, end], save] = useState([3, 9]);
  const [anchor, begin] = useState<number | null>(null);
  const [hover, preview] = useState<number | null>(null);
  const a = anchor ?? start,
    b = anchor === null ? end : (hover ?? anchor);
  const low = Math.min(a, b),
    high = Math.max(a, b),
    count = high - low + 1;
  const date = (i: number) =>
    zh ? (i < 7 ? "1月" : "2月") + rangeDays[i] + "日" : (i < 7 ? "Jan " : "Feb ") + rangeDays[i];
  const change = (i: number) => {
    preview(null);
    if (anchor === null) begin(i);
    else {
      save([Math.min(anchor, i), Math.max(anchor, i)]);
      begin(null);
    }
  };
  const week = zh ? ["一", "二", "三", "四", "五", "六", "日"] : ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div
      style={{ ...surface, maxWidth: 376, padding: compact ? 12 : 20 }}
      onPointerLeave={() => preview(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          begin(null);
          preview(null);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          begin(null);
          preview(null);
        }
      }}
    >
      <div style={{ ...spreadRow, marginBottom: compact ? 8 : 16 }}>
        <strong
          className="font-semibold tabular-nums"
          style={{ color: blue, fontSize: compact ? 13 : 16 }}
        >
          {date(low)}
          {high !== low ? " – " + date(high) : ""}
        </strong>
        <output className="whitespace-nowrap text-xs font-medium">
          {anchor !== null && hover === null
            ? zh
              ? "选择结束日"
              : "Pick end"
            : zh
              ? count + " 天"
              : count + (count === 1 ? " day" : " days")}
        </output>
      </div>
      <div aria-hidden className="mb-1 grid grid-cols-7 text-center text-xs text-muted">
        {week.map((day, i) => (
          <span key={i}>{day}</span>
        ))}
      </div>
      {[0, 7].map((first) => {
        const from = Math.max(0, low - first),
          to = Math.min(6, high - first);
        const left = Math.min(7, from);
        return (
          <div key={first} className="relative mt-1 grid grid-cols-7">
            <span
              aria-hidden
              className="absolute inset-y-0"
              style={{
                left: ((left * 100) / 7).toFixed(4) + "%",
                width: ((Math.max(0, to - from + 1) * 100) / 7).toFixed(4) + "%",
                background: tone("#e2eaff", "#323e67"),
                borderRadius: radius,
                opacity: anchor === null ? 1 : 0.7,
                transition: `width ${ms}ms ${ease},left ${ms}ms ${ease}`,
              }}
            />
            {week.map((_, day) => {
              const i = first + day,
                edge = i === low || i === high;
              return (
                <button
                  type="button"
                  key={i}
                  aria-label={date(i)}
                  aria-pressed={anchor === null ? i >= start && i <= end : i === anchor}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse" && anchor !== null) preview(i);
                  }}
                  onFocus={() => {
                    if (anchor !== null) preview(i);
                  }}
                  onKeyDown={(e) => {
                    const step = (
                      { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<
                        string,
                        number
                      >
                    )[e.key];
                    if (!step) return;
                    e.preventDefault();
                    const nodes =
                      e.currentTarget.parentElement!.parentElement!.querySelectorAll("button");
                    nodes[Math.max(0, Math.min(13, i + step))].focus({ preventScroll: true });
                  }}
                  onClick={() => change(i)}
                  className="relative min-w-0 font-medium tabular-nums focus-visible:z-10 focus-visible:outline-2"
                  style={{
                    height: compact ? 36 : 46,
                    borderRadius: radius,
                    fontSize: compact ? 12 : 15,
                    background: edge ? "#4161dc" : "transparent",
                    color: edge ? "white" : i >= low && i <= high ? blue : "inherit",
                    transition: `background-color ${ms * 0.5}ms,color ${ms * 0.5}ms`,
                  }}
                >
                  {rangeDays[i]}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
