"use client";
import { useState } from "react";

export function ColorCode({ zh, hex }: { zh: boolean; hex: string }) {
  const [status, set] = useState<"idle" | "copied" | "error">("idle");
  const label =
    status === "error"
      ? zh
        ? "请手动复制"
        : "Copy manually"
      : status === "copied"
        ? zh
          ? "已复制"
          : "Copied"
        : zh
          ? "复制色号"
          : "Copy hex";
  return (
    <span className="inline-flex items-center gap-1 font-mono text-sm font-semibold">
      <output className="select-all">{hex}</output>
      <button
        type="button"
        className="grid size-9 place-items-center rounded-full focus-visible:outline-2"
        aria-label={label + " " + hex}
        title={label}
        onBlur={() => set("idle")}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(hex);
            set("copied");
          } catch {
            set("error");
          }
        }}
      >
        <svg
          width="17"
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          {status === "idle" ? (
            <>
              <rect x="7" y="7" width="11" height="11" rx="2" />
              <path d="M4 13H2V2H13V4" />
            </>
          ) : (
            <path d={status === "copied" ? "m3 10 5 5L18 4" : "M10 2v10m0 4v1"} />
          )}
        </svg>
        <span role="status" className="sr-only">
          {status !== "idle" && label}
        </span>
      </button>
    </span>
  );
}
