"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, Icon } from "./motion-kit";
import { controlSurface, fieldColors, fieldText } from "./control-surfaces";

type Props = { zh: boolean; shakes: number; amp: number; duration: number };

export function InputErrorShake({ zh, shakes, amp, duration }: Props) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const id = useId();
  const [status, setStatus] = useState<"idle" | "error" | "valid">("idle");
  const error = status === "error";
  const valid = status === "valid";
  const state = status === "idle" && focused ? "focused" : status;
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
    <div
      className="w-full px-2 py-4"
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
        className="flex h-14 items-center gap-2 rounded-2xl"
        style={{
          ...controlSurface,
          padding: "0 8px 0 14px",
          color: fieldText[state],
          backgroundColor: fieldColors[state],
          transition: reduced ? "none" : "background-color 140ms ease, color 140ms ease",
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
          className="h-full min-w-0 flex-1 bg-transparent placeholder:text-muted outline-none! forced-colors:focus-visible:outline-solid!"
          style={{ color: "var(--color-ink)", fontSize: 14 }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            submit();
          }}
          onChange={(event) => {
            setValue(event.target.value);
            setStatus("idle");
            stopShake();
          }}
        />
        <button type="button" onClick={submit} aria-label={zh ? "提交" : "Submit"}
          className={`grid size-10 shrink-0 place-items-center rounded-xl motion-safe:transition-transform motion-safe:active:scale-90 ${focusRing}`}
          style={{
            color: error || valid ? "white" : "light-dark(#292a30, #f5f5f3)",
            background: error ? "#c33549" : valid ? "#047857" : "light-dark(#eceef2, #414249)",
          }}>
          <Icon name={valid ? "check" : "arrow"} size={20} />
        </button>
      </div>
      <p id={`${id}-error`} role="alert" className="h-5 text-xs" style={{ color: fieldText.error, marginTop: 8 }}>
        {error && (zh ? "请输入包含 @ 的邮箱地址" : "Enter an address that includes @")}
      </p>
    </div>
  );
}
