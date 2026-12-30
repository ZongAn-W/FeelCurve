"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { keycap, spring, play } from "./interaction-tools";

export function NotificationBell({
  zh,
  angle,
  duration,
}: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "订阅铃铛" : "Notification Bell";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  const bell = useRef<SVGSVGElement>(null);
  return (
    <button
      type="button"
      {...toggle}
      style={{ ...keycap, width: 72, height: 72, borderRadius: 24 }}
      onClick={() => {
        setOpen(!open);
        play(
          bell.current,
          [0, 1, -0.75, 0.5, -0.25, 0].map((i) => ({ transform: "rotate(" + angle * i + "deg)" })),
          open ? 0 : ms,
        );
      }}
    >
      <svg
        ref={bell}
        width="36"
        height="36"
        viewBox="0 0 24 24"
        style={{ transformOrigin: "50% 15%" }}
        stroke="currentColor"
        strokeWidth="1.6"
        fill={open ? "#ffbc4f" : "none"}
        strokeLinejoin="round"
      >
        <path d="M5 10a7 7 0 0 1 14 0q0 5 2 7H3q2-2 2-7ZM10 20q2 3 4 0M12 1v2" />
      </svg>
      <span
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          width: 11,
          height: 11,
          borderRadius: "50%",
          background: "#ee545b",
          scale: open ? "1" : "0",
          transition: "scale " + ms + "ms " + spring,
        }}
      />
    </button>
  );
}
