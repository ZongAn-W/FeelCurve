"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { center, row, panel, keycap, spring } from "./interaction-tools";

export function PasswordVisibility({
  zh,
  angle,
  duration,
}: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "密码显示切换" : "Password Visibility Toggle";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <div style={{ ...panel, ...row, padding: 8 }}>
      <span
        aria-live="polite"
        style={{ ...center, width: 140, fontSize: 19, fontFamily: "monospace", letterSpacing: 1 }}
      >
        {["••••••••", "Lake4826"].map((w, i) => (
          <span
            key={w}
            aria-hidden={i !== +open}
            style={{
              gridArea: "1/1",
              opacity: i === +open ? 1 : 0,
              transition: "opacity " + ms + "ms",
            }}
          >
            {w}
          </span>
        ))}
      </span>
      <button type="button" {...toggle} style={keycap}>
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          style={{
            transform: "rotate(" + (open ? 0 : angle) + "deg)",
            transition: "transform " + ms + "ms " + spring,
          }}
        >
          <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {!open && <path d="M12 0V24" />}
        </svg>
      </button>
    </div>
  );
}
