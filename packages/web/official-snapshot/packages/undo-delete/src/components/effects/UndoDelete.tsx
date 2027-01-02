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
    <div
      style={{
        ...panel,
        width: "100%",
        overflow: "hidden",
        padding: 15,
        border: 0,
        background: "light-dark(#fff, #2b2c32)",
        boxShadow: "0 4px 14px #0e11230d",
      }}
    >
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
        style={{
          ...keycap,
          width: "100%",
          border: 0,
          boxShadow: "none",
          backgroundColor: removed ? "light-dark(#e1f2ed, #233e39)" : "light-dark(#ffede9, #4a3133)",
          color: removed ? "light-dark(#086853, #77e1c4)" : "light-dark(#ae352d, #ffb5ac)",
          fontWeight: 500,
          transition: ms ? "background-color 160ms ease, color 160ms ease" : "none",
        }}
        onClick={() => setRemoved(!removed)}
      >
        {removed ? (zh ? "↶ 撤销删除" : "↶ Undo delete") : zh ? "删除草稿" : "Delete draft"}
      </button>
    </div>
  );
}
