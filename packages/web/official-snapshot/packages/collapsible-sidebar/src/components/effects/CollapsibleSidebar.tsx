"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, frame, landscape } from "./interaction-tools";

export function CollapsibleSidebar({
  zh,
  width,
  duration,
}: {
  zh: boolean;
  width: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "折叠侧边栏" : "Collapsible Sidebar";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <div style={{ ...frame, display: "flex", justifyContent: "start" }}>
      <div
        style={{
          height: "100%",
          paddingTop: 8,
          width: open ? width : 44,
          background: "var(--color-surface-2)",
          overflow: "hidden",
          transition: "width " + ms + "ms",
        }}
      >
        <button
          type="button"
          {...toggle}
          aria-expanded={open}
          style={{ width: 44, height: 40, fontSize: 20 }}
        >
          {open ? "‹" : "›"}
        </button>
        {(zh ? ["主页", "文件", "设置"] : ["Home", "Files", "Settings"]).map((n, i) => (
          <div
            key={n}
            aria-label={n}
            style={{ ...row, gap: 0, justifyContent: "start", whiteSpace: "nowrap", height: 30 }}
          >
            <span style={{ width: 44, textAlign: "center", flexShrink: 0 }}>
              {["⌂", "▣", "⚙"][i]}
            </span>
            <span style={{ opacity: +open, transition: "opacity " + ms + "ms" }}>{n}</span>
          </div>
        ))}
      </div>
      <span
        style={{ flex: 1, margin: 12, height: 120, background: landscape(4), borderRadius: 10 }}
      />
    </div>
  );
}
