"use client";

import { useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp } from "./motion-kit";

type Props = { zh: boolean; offset: number; duration: number; labelSize: number };
type Message = "idle" | "saved" | "error";

export function FloatingLabelInput({ zh, offset, duration, labelSize }: Props) {
  const reduced = useReducedMotion();
  const id = useId();
  const inputId = `${id}-email`;
  const statusId = `${id}-status`;
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [message, setMessage] = useState<Message>("idle");
  const durationMs = clamp(duration, 0, 2000);
  const lift = clamp(offset, 4, 28);
  const small = clamp(labelSize, 9, 18);
  const restingTop = 22;
  const floated = focused || value.length > 0;
  const floatedTop = Math.max(2, Math.min(restingTop, restingTop - lift));
  const statusText =
    message === "error"
      ? zh
        ? "请先输入邮箱，再按 Enter 保存"
        : "Enter an email before pressing Enter to save"
      : message === "saved"
        ? zh
          ? "示例邮箱已保存"
          : "Sample email saved"
        : zh
          ? "按 Enter 保存"
          : "Press Enter to save";
  const labelColor = focused ? "text-indigo-500" : floated ? "text-muted" : "text-muted";
  const borderColor = message === "error" ? "border-rose-400" : focused ? "border-indigo-500" : "border-line hover:border-indigo-300";
  return (
    <div className="w-full py-2">
      <div className="relative w-full">
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden
          className={`pointer-events-none absolute left-4 top-5 ${focused ? "text-indigo-400" : "text-muted"}`}
          fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M16 8v6c0 4 6 2 6-2a10 10 0 1 0-4 8" />
        </svg>
        <input
          ref={input}
          id={inputId}
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          value={value}
          aria-invalid={message === "error" ? true : undefined}
          aria-describedby={statusId}
          onChange={(event) => {
            setValue(event.target.value);
            setMessage("idle");
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (value.trim().length === 0) {
              setMessage("error");
              input.current?.focus();
            } else {
              setMessage("saved");
            }
          }}
          className={`h-[62px] w-full rounded-[14px] border bg-surface pl-12 pr-3 pb-1.5 pt-[27px] text-[13px] leading-normal text-ink outline-none transition-[border-color,box-shadow] duration-200 ${borderColor} ${
            focused ? "ring-2 ring-indigo-500/15" : ""
          }`}
        />
        <label
          htmlFor={inputId}
          className={`pointer-events-none absolute left-12 select-none font-medium ${labelColor}`}
          style={{
            top: floated ? floatedTop : restingTop,
            fontSize: floated ? small : 15,
            lineHeight: 1.2,
            transition: reduced ? "none" : `top ${durationMs}ms cubic-bezier(.2,.75,.2,1), font-size ${durationMs}ms cubic-bezier(.2,.75,.2,1), color ${durationMs}ms ease`,
            willChange: "top, font-size",
          }}
        >
          {zh ? "邮箱地址" : "Email address"}
        </label>
      </div>
      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className={`mt-2 min-h-4 px-1 text-xs leading-4 ${
          message === "error" ? "text-rose-500" : message === "saved" ? "text-emerald-600" : "text-muted"
        }`}
      >
        {statusText}
      </p>
    </div>
  );
}
