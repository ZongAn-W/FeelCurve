"use client";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState, useEffect, useRef } from "react";
import { Action, surface, hint, spreadRow, inset, teal, ease } from "./motion-controls";

export function PasswordVisibility({
  zh,
  angle,
  duration,
  stagger = 30,
  rise = 8,
  timeout = 6,
}: {
  zh: boolean;
  angle: number;
  duration: number;
  stagger?: number;
  rise?: number;
  timeout?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [open, show] = useState(false);
  const [remaining, setRemaining] = useState(timeout);
  const sample = "Lake4826";
  const progress = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const end = Date.now() + timeout * 1000;
    setRemaining(timeout);
    const timer = window.setTimeout(() => show(false), timeout * 1000);
    const tick = window.setInterval(() => {
      setRemaining(Math.max(1, Math.round((end - Date.now()) / 1000)));
    }, 1000);
    const anim = progress.current?.animate(
      [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
      { duration: timeout * 1000, fill: "forwards" },
    );
    return () => {
      clearTimeout(timer);
      clearInterval(tick);
      anim?.cancel();
    };
  }, [open, timeout]);
  return (
    <div
      style={{
        ...surface,
        border: 0,
        background: "light-dark(#fff, #292c33)",
        padding: 15,
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
    >
      <div style={{ ...spreadRow, ...hint, marginBottom: 10 }}>
        <span>{zh ? "示例密码" : "Sample password"}</span>
        <span role="timer" style={{ color: teal }}>
          {open
            ? zh
              ? remaining + " 秒后隐藏"
              : "Hides in " + remaining + "s"
            : zh
              ? "已隐藏"
              : "Hidden"}
        </span>
      </div>
      <div
        style={{
          ...spreadRow,
          padding: "6px 6px 6px 12px",
          background: inset,
          borderRadius: 12,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "ui-monospace,Consolas,monospace",
            fontSize: 19,
            fontWeight: 600,
          }}
        >
          {Array.from(sample, (char, i) => (
            <span
              aria-hidden
              key={i}
              style={{ display: "grid", width: "clamp(14px, 4.7vw, 19px)", placeItems: "center" }}
            >
              {[false, true].map((shown, j) => (
                <span
                  key={j}
                  style={{
                    gridArea: "1/1",
                    opacity: open === shown ? 1 : 0,
                    transform:
                      open === shown ? "none" : `translateY(${shown ? rise : -rise}px) scale(.65)`,
                    transitionProperty: ms ? "opacity,transform" : "none",
                    transitionDuration: `${ms * 0.6}ms,${ms}ms`,
                    transitionTimingFunction: `ease,${ease}`,
                    transitionDelay: ms ? (open ? i : 7 - i) * stagger + "ms" : "0ms",
                  }}
                >
                  {shown ? char : "•"}
                </span>
              ))}
            </span>
          ))}
        </div>
        <span className="sr-only" aria-live="polite">
          {open ? sample : null}
        </span>
        <Action
          aria-pressed={open}
          aria-label={zh ? "显示示例密码" : "Show sample password"}
          onClick={() => {
            setRemaining(timeout);
            show((v) => !v);
          }}
          style={{
            flex: "0 0 42px",
            height: 42,
            padding: 0,
            color: open ? "light-dark(#fff, #103d33)" : teal,
            background: open ? teal : "light-dark(#dcefe9, #263d3b)",
            transition: ms ? "background-color 160ms ease, color 160ms ease" : "none",
            outlineColor: "currentColor",
            outlineOffset: -3,
          }}
        >
          <svg
            aria-hidden
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M2 12 Q12 -3 22 12 Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            <path
              d="M12 1V23"
              style={{
                transformOrigin: "center",
                transform: `rotate(${open ? 0 : -angle}deg) scaleY(${open ? 0 : 1})`,
                transition: `transform ${ms}ms ${ease}`,
              }}
            />
          </svg>
        </Action>
        {open && ms > 0 && (
          <span
            aria-hidden
            ref={progress}
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              width: "100%",
              height: 2,
              background: teal,
              transformOrigin: "left",
            }}
          />
        )}
      </div>
    </div>
  );
}
