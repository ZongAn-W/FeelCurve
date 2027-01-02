"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { surface, orange, Switcher, spreadRow, tone, ease } from "./motion-controls";

const series = [
  [1, 4, 3, 5, 2, 6],
  [4, 6, 5, 8, 3, 2],
  [8, 7, 4, 3, 9, 5],
];
export function PeriodBars({
  zh,
  height,
  duration,
  compact,
}: {
  zh: boolean;
  height: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  const [selected, pick] = useState<number | null>(null);
  const [hover, preview] = useState<number | null>(null);
  const data = series[n];
  const current = hover ?? selected ?? data.indexOf(Math.max(...data));
  const periods = zh ? ["日", "周", "月"] : ["Day", "Week", "Month"];
  const ticks = [
    zh ? ["一", "二", "三", "四", "五", "六"] : ["Mo", "Tu", "We", "Th", "Fr", "Sa"],
    ["W1", "W2", "W3", "W4", "W5", "W6"],
    zh ? ["1月", "2月", "3月", "4月", "5月", "6月"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  ][n];
  return (
    <div
      style={{
        ...surface,
        maxWidth: 376,
        padding: compact ? 12 : 20,
        background: tone("#fff", "#242226"),
      }}
    >
      <div style={spreadRow}>
        <output
          className="inline-flex items-baseline gap-1 font-bold leading-none tabular-nums"
          style={{ fontSize: compact ? 22 : 36 }}
        >
          {data.reduce((sum, v) => sum + v, 0)}
          <span className="text-xs font-medium text-muted">kWh</span>
        </output>
        <div style={{ width: compact ? "66%" : "53%", minWidth: zh ? 108 : 144 }}>
          <Switcher
            labels={periods}
            current={n}
            select={(i) => {
              set(i);
              pick(null);
              preview(null);
            }}
            ms={ms}
            color={orange}
          />
        </div>
      </div>
      <div
        className="relative mt-2 grid grid-cols-6"
        onPointerLeave={() => preview(null)}
        style={{ height: height + 44 }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-6"
          style={{
            height,
            borderBottom: "1px solid var(--color-line)",
            background:
              "repeating-linear-gradient(to top, var(--color-line) 0 1px,transparent 1px 33.33%)",
          }}
        />
        {data.map((v, i) => {
          const focus = current === i;
          const h = Math.round((height * v) / 9);
          return (
            <button
              key={i}
              type="button"
              aria-label={ticks[i] + " · " + v + " kWh"}
              aria-pressed={selected === i}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") preview(i);
              }}
              onFocus={() => preview(i)}
              onBlur={() => preview(null)}
              onClick={() => {
                pick(selected === i ? null : i);
                preview(null);
              }}
              className="relative flex flex-col items-center justify-end rounded-md font-mono text-[11px] focus-visible:outline-2"
              style={{ color: focus ? orange : "var(--color-muted)" }}
            >
              <span className="mb-1 font-bold tabular-nums" style={{ opacity: focus ? 1 : 0.8 }}>
                {v}
              </span>
              <span
                style={{
                  width: "59%",
                  height: h,
                  borderRadius: "6px 6px 2px 2px",
                  background: focus
                    ? "linear-gradient(#ffe2a0,#ff8729 78%)"
                    : tone("#dcdfe8", "#635e64"),
                  boxShadow: focus ? "0 0 13px #ff8b2838" : "none",
                  transition: `height ${ms}ms ${ease}, box-shadow ${ms}ms`,
                }}
              />
              <span className="grid h-6 place-items-center font-semibold">{ticks[i]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
