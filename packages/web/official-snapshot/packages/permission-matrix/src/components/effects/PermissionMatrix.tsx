"use client";
import { plainSurface as surface, controlWell as inset } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState } from "react";
import { Action, hint, teal, blue, ease, Stroke } from "./motion-controls";
export function PermissionMatrix({
  zh,
  size,
  duration,
  stagger = 80,
  burst = 20,
}: {
  zh: boolean;
  size: number;
  duration: number;
  stagger?: number;
  burst?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [flags, set] = useState([false, false, false, false]);
  const [batch, mark] = useState<number | null>(null);
  const roles = zh ? ["访客", "成员"] : ["Guest", "Member"],
    cols = zh ? ["查看", "编辑"] : ["View", "Edit"];
  return (
    <div
      style={{
        ...surface,
        display: "grid",
        gridTemplateColumns: "1.2fr 1fr 1fr",
        gap: 8,
        alignItems: "center",
      }}
    >
      <output style={{ fontSize: 20, fontWeight: 700 }}>{flags.filter(Boolean).length} / 4</output>
      {cols.map((col, i) => {
        const all = flags[i] && flags[i + 2],
          some = flags[i] || flags[i + 2];
        return (
          <Action
            key={i}
            aria-pressed={all || (some ? "mixed" : false)}
            onClick={() => {
              mark(i);
              set(flags.map((v, j) => (j % 2 === i ? !all : v)));
            }}
            style={{
              paddingInline: 1,
              color: i ? blue : teal,
              background: some ? (i ? "#6583ed26" : "#10b79526") : inset,
            }}
          >
            {col}
            <Stroke
              size={13}
              d={all ? "M4 12l5 5L20 6" : some ? "M5 12h14" : "M12 5v14m-6-6 6 6 6-6"}
            />
          </Action>
        );
      })}
      {roles.map((role, r) => (
        <div key={r} style={{ display: "contents" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <span style={{ background: inset, padding: 5, borderRadius: 20, ...hint }}>
              <Stroke
                size={16}
                d={
                  r
                    ? "M4 20v-2a8 6 0 0 1 16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0"
                    : "M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"
                }
              />
            </span>
            {role}
          </span>
          {cols.map((col, c) => {
            const k = r * 2 + c,
              on = flags[k],
              color = c ? blue : teal;
            const delay = batch === c && ms ? stagger * (on ? r : 1 - r) : 0;
            const timing = `${ms}ms ${ease} ${delay}ms`;
            return (
              <Action
                key={c}
                aria-label={role + " " + col}
                aria-pressed={on}
                onClick={() => {
                  mark(null);
                  set(flags.map((v, j) => (k === j ? !v : v)));
                }}
                style={{
                  position: "relative",
                  height: 44,
                  overflow: "hidden",
                  background: on ? (c ? "#6583ed26" : "#10b79526") : inset,
                  color,
                  transition: `background ${timing}`,
                }}
              >
                {on && ms > 0 && (
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      width: burst * 2,
                      height: burst * 2,
                      background: color,
                      borderRadius: 100,
                      animation: `fc-grant ${timing} both`,
                    }}
                  />
                )}
                <svg
                  aria-hidden
                  width={size + 6}
                  height={size + 6}
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="8"
                    style={{ opacity: on ? 0 : 0.36, transition: `opacity ${timing}` }}
                  />
                  <path
                    d="M4 12l5 5L20 6"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={on ? 0 : 1}
                    style={{ transition: `stroke-dashoffset ${timing}` }}
                  />
                </svg>
              </Action>
            );
          })}
        </div>
      ))}
      <style>
        {
          "@keyframes fc-grant{from{opacity:.42;transform:scale(.12)}to{opacity:0;transform:scale(1)}}"
        }
      </style>
    </div>
  );
}
