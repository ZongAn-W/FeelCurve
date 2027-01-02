"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { surface, Action, Stroke, spreadRow, ease, tone } from "./motion-controls";

export function StorageQuota({
  zh,
  lift,
  duration,
  compact,
}: {
  zh: boolean;
  lift: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, select] = useState(0);
  const [[photos, docs], allocate] = useState([45, 25]);
  const values = [photos, docs, 100 - photos - docs];
  const names = zh ? ["图片", "文稿", "可用"] : ["Photos", "Docs", "Free"];
  const colors = ["#8667ec", "#139d96", tone("#a7b7cf", "#727d90")];
  const timing = ms + "ms " + ease;
  function adjust(amount: number) {
    if (n === 2) return;
    allocate(([p, d]) => {
      const change = Math.max(-(n === 0 ? p : d), Math.min(amount, 100 - p - d));
      return n === 0 ? [p + change, d] : [p, d + change];
    });
  }
  return (
    <div style={{ ...surface, maxWidth: 372, padding: compact ? 12 : 18 }}>
      <div style={{ ...spreadRow, justifyContent: "start" }}>
        <span aria-hidden style={{ color: colors[n] }}>
          <Stroke
            size={compact ? 19 : 24}
            d={
              [
                "M4 3h16v18H4ZM4 17l5-6 4 5 2-3 5 5M14 8h1",
                "M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6M9 16h5",
                "M5 5h14l3 9v5H2v-5ZM3 13h18M6 16h1M10 16h1",
              ][n]
            }
          />
        </span>
        <output className="inline-flex items-baseline gap-1 text-xs font-medium tabular-nums">
          <span>{names[n]} · </span>
          <strong style={{ fontSize: compact ? 18 : 24 }}>{values[n]}GB</strong>
          <span className="text-muted">/ 100GB</span>
        </output>
      </div>
      <div className="flex w-full" style={{ marginTop: lift + 9, height: compact ? 28 : 44 }}>
        {values.map((v, i) => (
          <span
            key={i}
            aria-hidden
            style={{
              width: v + "%",
              opacity: v ? 1 : 0,
              transform: `translateY(${n === i ? -lift : 0}px)`,
              transition: `width ${timing},transform ${timing},opacity ${timing}`,
              paddingRight: v ? 2 : 0,
            }}
          >
            <span
              className="block size-full rounded-lg"
              style={{
                backgroundColor: colors[i],
                backgroundImage:
                  "repeating-linear-gradient(90deg,transparent 0 5px,#ffffff42 5px 6px),linear-gradient(#fff2,transparent)",
                boxShadow:
                  n === i ? "0 6px 11px #080f222a,inset 0 1px 1px #fff6" : "inset 0 1px 2px #fff4",
              }}
            />
          </span>
        ))}
      </div>
      <div className="mt-1 flex justify-between gap-1">
        {names.map((label, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={n === i}
            onClick={() => select(i)}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold focus-visible:outline-2"
            style={{ background: n === i ? "var(--color-surface-3)" : "transparent" }}
          >
            <span className="size-2 rounded-full" style={{ background: colors[i] }} />
            {label}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex h-8 items-center justify-between gap-2">
        <Action
          disabled={n === 2 || !values[n]}
          aria-label={zh ? "减少 5GB" : "Remove 5GB"}
          onClick={() => adjust(-5)}
        >
          −5 GB
        </Action>
        <span className="text-xs tabular-nums text-muted">
          {zh ? "已用 " : "Used "}
          {photos + docs}%
        </span>
        <Action
          disabled={n === 2 || !values[2]}
          aria-label={zh ? "增加 5GB" : "Add 5GB"}
          onClick={() => adjust(5)}
        >
          +5 GB
        </Action>
      </div>
      <Action
        aria-label={zh ? "重置容量" : "Reset storage"}
        style={{
          position: "absolute",
          right: compact ? 12 : 18,
          top: compact ? 12 : 18,
          padding: 6,
          minWidth: 34,
        }}
        onClick={() => {
          allocate([45, 25]);
          select(0);
        }}
      >
        <Stroke d="M4 10a8 8 0 1 1 2 8M4 4v6h6" size={17} />
      </Action>
    </div>
  );
}
