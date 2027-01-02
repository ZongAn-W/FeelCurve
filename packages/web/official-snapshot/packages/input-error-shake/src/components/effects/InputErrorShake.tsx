"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; shakes: number; amp: number; duration: number };

export function InputErrorShake({ zh, shakes, amp, duration }: Props) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState("");
  const id = useId();
  const [status, setStatus] = useState<"idle" | "error" | "valid">("idle");
  const error = status === "error";
  const valid = status === "valid";
  const shell = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);
  useEffect(() => () => animation.current?.cancel(), []);
  const stopShake = () => {
    animation.current?.cancel();
    animation.current = null;
  };
  const submit = () => {
    if (value.includes("@")) {
      setStatus("valid");
      stopShake();
      return;
    }
    setStatus("error");
    stopShake();
    if (reduced || !shell.current) return;
    const frames: Keyframe[] = [{ transform: "translateX(0)" }];
    for (let index = 1; index <= shakes * 2; index += 1) {
      const decay = 1 - (index - 1) / (shakes * 2 + 1);
      const direction = index % 2 === 1 ? 1 : -1;
      frames.push({ transform: `translateX(${direction * amp * decay}px)` });
    }
    frames.push({ transform: "translateX(0)" });
    animation.current = shell.current.animate(frames, { duration, easing: "ease-out" });
  };
  return (
    <form
      className="w-full px-2 py-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setStatus("idle");
          stopShake();
        }
      }}
    >
      <label htmlFor={id} className="mb-2.5 block text-sm font-semibold">
        {zh ? "邮箱地址" : "Email address"}
      </label>
      <div
        ref={shell}
        className="flex h-14 items-center gap-2 rounded-2xl bg-surface text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-400"
        style={{
          padding: "0 7px 0 12px",
          border: `1.5px solid ${error ? "#ec5266" : valid ? "#20ad80" : "var(--color-line)"}`,
          boxShadow: error ? "0 0 0 4px #ec526620" : "0 5px 16px -10px #12213955",
          transition: reduced ? "none" : "border-color 140ms, box-shadow 140ms",
        }}
      >
        <svg aria-hidden width="19" height="19" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="shrink-0">
          <rect x="2" y="4" width="20" height="16" rx="4" />
          <path d="m3 6 9 7 9-7" />
        </svg>
        <input
          id={id}
          value={value}
          inputMode="email"
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder="you@mail.com"
          className="h-full min-w-0 flex-1 bg-transparent outline-none"
          style={{ color: "var(--color-ink)", fontSize: 14 }}
          onChange={(event) => {
            setValue(event.target.value);
            setStatus("idle");
            stopShake();
          }}
        />
        <button type="submit" aria-label={zh ? "提交" : "Submit"}
          className={`grid size-10 shrink-0 place-items-center rounded-xl motion-safe:transition-transform motion-safe:active:scale-90 ${focusRing}`}
          style={{ color: "white", background: error ? "#c33549" : valid ? "#047857" : "#4055cf" }}>
          <Icon name={valid ? "check" : "arrow"} size={20} />
        </button>
      </div>
      <p id={`${id}-error`} role="alert" className="mt-2 h-5 text-xs text-rose-400 stage-light:text-rose-700">
        {error && (zh ? "请输入包含 @ 的邮箱地址" : "Enter an address that includes @")}
      </p>
    </form>
  );
}
