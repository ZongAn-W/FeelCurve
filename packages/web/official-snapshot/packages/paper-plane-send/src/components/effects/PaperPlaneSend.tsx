"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { play } from "./interaction-tools";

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
  const [phase, setPhase] = useState<"idle" | "sending" | "sent">("idle");
  const plane = useRef<SVGSVGElement>(null);
  const streak = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const flying = phase === "sending",
    done = phase === "sent";
  useEffect(() => () => clearTimeout(timer.current), []);
  function launch() {
    if (flying) return;
    if (!ms) {
      setPhase("sent");
      return;
    }
    setPhase("sending");
    play(
      plane.current,
      [
        { transform: "none" },
        { transform: "translate(-8px,4px) rotate(-10deg) scale(.9)", offset: 0.18 },
        {
          transform: `translate(${travel * 0.65}px,${-travel * 0.43}px) rotate(-7deg)`,
          opacity: 1,
          offset: 0.46,
        },
        {
          transform: `translate(${travel}px,${-travel / 2}px) rotate(9deg) scale(.65)`,
          opacity: 0,
          offset: 0.57,
        },
        { transform: "translate(-34px,12px) scale(.7)", opacity: 0, offset: 0.61 },
        { transform: "translate(3px,-1px) scale(1.08)", opacity: 1, offset: 0.88 },
        { transform: "none" },
      ],
      ms,
    );
    play(
      streak.current,
      [
        { opacity: 0, transform: "rotate(-28deg) scaleX(.1)" },
        { opacity: 0.95, offset: 0.4 },
        { opacity: 0, transform: "rotate(-28deg) scaleX(1)" },
      ],
      ms * 0.5,
      ms * 0.18,
    );
    timer.current = window.setTimeout(() => setPhase("sent"), ms);
  }
  return (
    <button
      type="button"
      onClick={launch}
      aria-disabled={flying}
      onKeyDown={(e) => {
        if (e.repeat && e.key === "Enter") e.preventDefault();
      }}
      className="relative flex h-[76px] w-[226px] max-w-full items-center justify-center gap-4 rounded-full font-semibold text-white focus-visible:outline-2"
      style={{
        color: "white",
        background: done
          ? "linear-gradient(160deg,#1f967e,#096657)"
          : "linear-gradient(160deg,#659aff,#395ae5 65%,#3442ba)",
        boxShadow:
          "inset 0 2px 2px #ffffff70,inset 0 -4px 6px #07153740,0 12px 24px -9px " +
          (done ? "#23917f80" : "#476fe3bb"),
        transition: "box-shadow " + ms * 0.35 + "ms",
      }}
    >
      <span className="relative grid size-12 place-items-center">
        <span
          ref={streak}
          aria-hidden
          className="absolute left-[35%] h-[7px] origin-left border-y-2 border-white/80 opacity-0"
          style={{ width: travel }}
        />
        <svg
          ref={plane}
          aria-hidden
          viewBox="0 0 56 56"
          width="48"
          height="48"
          style={{ filter: "drop-shadow(0 4px 2px #14255755)" }}
        >
          <path d="M2 23 53 4 37 50 23 35Z" fill="#f9fcff" />
          <path d="M2 23 53 4 19 30Z" fill="#daeaff" />
          <path d="M19 30 53 4 24 35 20 45Z" fill="#8da9ed" />
          <path d="M20 45 24 35 29 40Z" fill="#4357a4" />
        </svg>
      </span>
      <span className="relative w-[74px] text-center text-lg" aria-live="polite">
        {done ? (
          <>
            <span className="block text-base">✓ {zh ? "已发送" : "Sent"}</span>
            <span className="block text-xs font-medium">{zh ? "再次发送" : "Send again"}</span>
          </>
        ) : flying ? (
          zh ? (
            "发送中"
          ) : (
            "Sending"
          )
        ) : zh ? (
          "发送"
        ) : (
          "Send"
        )}
      </span>
    </button>
  );
}
