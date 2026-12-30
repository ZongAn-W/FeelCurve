"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, keycap, accent, play } from "./interaction-tools";

export function PaperPlaneSend({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const plane = useRef<SVGSVGElement>(null);
  const [sent, setSent] = useState(false);
  return (
    <button
      type="button"
      style={{ ...keycap, ...row, minWidth: 148, height: 54 }}
      onClick={() => {
        setSent(true);
        play(
          plane.current,
          [
            { transform: "none" },
            {
              transform: "translate(" + travel + "px,-" + travel / 2 + "px)",
              opacity: 0,
              offset: 0.55,
            },
            { transform: "translate(-18px,8px)", opacity: 0, offset: 0.56 },
            { transform: "none", opacity: 1 },
          ],
          ms,
        );
      }}
    >
      <svg
        ref={plane}
        viewBox="0 0 24 24"
        width="24"
        height="24"
        stroke={accent}
        strokeLinejoin="round"
        fill="none"
        strokeWidth="2"
      >
        <path d="M2 10 22 2l-8 20-4-8ZM10 14 22 2" />
      </svg>
      <span aria-live="polite">
        {sent ? (zh ? "再次发送" : "Send again") : zh ? "发送" : "Send"}
      </span>
    </button>
  );
}
