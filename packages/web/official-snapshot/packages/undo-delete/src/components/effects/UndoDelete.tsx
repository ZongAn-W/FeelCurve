"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, panel, keycap, landscape } from "./interaction-tools";

export function UndoDelete({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [removed, setRemoved] = useState(false);
  return (
    <div style={{ ...panel, width: "100%", overflow: "hidden", padding: 14 }}>
      <div
        aria-hidden={removed}
        style={{
          ...row,
          height: removed ? 0 : 56,
          opacity: removed ? 0 : 1,
          transform: "translateX(" + (removed ? -travel : 0) + "px)",
          transition: "all " + ms + "ms",
          overflow: "hidden",
        }}
      >
        <span style={{ background: landscape(0), width: 50, height: 36, borderRadius: 8 }} />
        {zh ? "山间草稿" : "Mountain notes"}
      </div>
      <button
        type="button"
        style={{ ...keycap, width: "100%" }}
        onClick={() => setRemoved(!removed)}
      >
        {removed ? (zh ? "↶ 撤销删除" : "↶ Undo delete") : zh ? "删除草稿" : "Delete draft"}
      </button>
    </div>
  );
}
