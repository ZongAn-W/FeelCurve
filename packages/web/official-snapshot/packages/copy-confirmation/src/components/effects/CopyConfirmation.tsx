"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = {
  zh: boolean;
  holdMs: number;
  morphMs: number;
  iconSize: number;
  compact?: boolean;
};

const INVITE_CODE = "FEELCURVE-2026";

export function CopyConfirmation({
  zh,
  holdMs,
  morphMs,
  iconSize,
  compact = false,
}: Props) {
  const reduced = useReducedMotion();
  const hold = Math.max(0, Math.round(holdMs));
  const icon = clamp(Math.round(iconSize), 10, 40);
  const visualMs = reduced ? 0 : Math.max(0, Math.round(morphMs));
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const attempt = useRef(0);
  const checkRef = useRef<HTMLSpanElement>(null);
  const pulseRef = useRef<Animation | null>(null);

  const clearTimer = () => {
    if (timer.current !== undefined) {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    }
  };

  useEffect(
    () => () => {
      clearTimer();
      attempt.current += 1;
      pulseRef.current?.cancel();
      pulseRef.current = null;
    },
    [],
  );

  const pulseCheck = () => {
    if (visualMs === 0) return;
    const node = checkRef.current;
    if (!node || typeof node.animate !== "function") return;
    pulseRef.current?.cancel();
    const animation = node.animate(
      [
        { transform: "scale(.78) rotate(-10deg)", opacity: 0.65 },
        { transform: "scale(1.1) rotate(2deg)", opacity: 1, offset: 0.62 },
        { transform: "scale(1) rotate(0deg)", opacity: 1 },
      ],
      { duration: visualMs, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    pulseRef.current = animation;
    animation.onfinish = () => {
      if (pulseRef.current === animation) pulseRef.current = null;
    };
    animation.oncancel = () => {
      if (pulseRef.current === animation) pulseRef.current = null;
    };
  };

  const copy = async () => {
    const current = (attempt.current += 1);
    clearTimer();
    setError(false);
    try {
      const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
      if (!clipboard || typeof clipboard.writeText !== "function") {
        throw new Error("Clipboard unavailable");
      }
      await clipboard.writeText(INVITE_CODE);
      if (current !== attempt.current) return;
      setCopied(true);
      setError(false);
      pulseCheck();
      clearTimer();
      timer.current = window.setTimeout(() => {
        timer.current = undefined;
        if (current === attempt.current) setCopied(false);
      }, hold);
    } catch {
      if (current !== attempt.current) return;
      clearTimer();
      setCopied(false);
      setError(true);
    }
  };

  const state = error ? "error" : copied ? "copied" : "idle";
  const buttonLabel = error
    ? zh
      ? "复制失败，再试一次"
      : "Couldn't copy. Try again"
    : copied
      ? zh
        ? "已复制到剪贴板"
        : "Copied to clipboard"
      : zh
        ? "复制邀请码"
        : "Copy invite code";
  const helper = error
    ? zh
      ? "剪贴板不可用，请手动选择上方邀请码"
      : "Clipboard unavailable. Select the code above to copy it."
    : copied
      ? zh
        ? "已复制，可继续粘贴分享"
        : "Copied. Paste it wherever you like."
      : zh
        ? "邀请码 24 小时内有效"
        : "Invite code is valid for 24 hours.";
  const ariaLabel = error
    ? zh
      ? "复制失败，再试一次复制邀请码"
      : "Copy failed. Try copying the invite code again"
    : copied
      ? zh
        ? "已复制邀请码，再按一次可重新复制"
        : "Invite code copied. Press again to copy it again"
      : zh
        ? "复制邀请码 FEELCURVE-2026"
        : "Copy invite code FEELCURVE-2026";
  const tint = error ? "#ffc2b9" : copied ? "#a0efd0" : "#d4c9ff";
  return (
    <div
      data-copy-state={state}
      className="w-full overflow-hidden rounded-2xl text-[#271e43] shadow-lg"
      style={{
        containerType: "inline-size",
        backgroundColor: tint,
        transition: `background-color ${visualMs}ms ease`,
        maskImage: "radial-gradient(circle at left 60%, transparent 6px, black 6.5px), radial-gradient(circle at right 60%, transparent 6px, black 6.5px)",
        maskComposite: "intersect",
      }}
    >
      <div className="relative flex items-center justify-between gap-2" style={{ height: compact ? 102 : 126, paddingInline: compact ? 18 : 22 }}>
        <div>
          <div className="text-xs font-medium">{zh ? "邀请码" : "Invite code"}</div>
          <code className="block select-all whitespace-nowrap font-mono font-bold" style={{ fontSize: compact ? "clamp(15px, 6.7cqw, 18px)" : "clamp(16px, 7cqw, 21px)" }}>
            {INVITE_CODE}
          </code>
          <p role="status" aria-live="polite" aria-atomic="true" className="mt-1 text-[11px] leading-tight">
            {helper}
          </p>
        </div>
        <svg aria-hidden width="38" height="60" viewBox="0 0 38 60" fill="currentColor" className="shrink-0">
          {[1, 4, 6, 10, 13, 18, 21, 25, 27, 31, 35].map((x, i) => (
            <rect key={x} x={x} y="0" height="60" width={[2, 1, 2, 1, 3][i % 5]} />
          ))}
        </svg>
      </div>
      <div className="mx-3 flex items-center border-t border-dashed border-current/40 px-1" style={{ height: compact ? 68 : 84 }}>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={ariaLabel}
          data-copy-state={state}
          className={`relative flex w-full items-center justify-center rounded-xl font-semibold ${focusRing}`}
          style={{
            height: compact ? 40 : 48,
            gap: 8,
            fontSize: compact ? 13 : 14,
            background: error ? "#b91c1c" : copied ? "#095845" : "#2e2355",
            fontWeight: 600,
            color: "#ffffff",
            boxShadow: "0 8px 18px -12px rgba(15,23,42,0.55)",
            transition: `background-color ${visualMs}ms ease, color ${visualMs}ms ease`,
          }}
        >
          <span
            aria-hidden
            className="relative grid shrink-0 place-items-center"
            style={{ width: icon, height: icon }}
          >
            <span
              className="absolute inset-0 grid place-items-center"
              style={{
                opacity: copied ? 0 : 1,
                transform: copied ? "scale(.45) rotate(-32deg)" : "scale(1) rotate(0deg)",
                transition:
                  visualMs === 0
                    ? "none"
                    : `opacity ${visualMs}ms ease, transform ${visualMs}ms cubic-bezier(.2,.8,.2,1)`,
              }}
            >
              <svg
                width={icon}
                height={icon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <rect x="9" y="9" width="10.5" height="11.5" rx="2.4" />
                <path d="M15 9V6.4A2.4 2.4 0 0 0 12.6 4H6.4A2.4 2.4 0 0 0 4 6.4v6.2A2.4 2.4 0 0 0 6.4 15H9" />
              </svg>
            </span>
            <span ref={checkRef} className="absolute inset-0 grid place-items-center">
              <span
                className="grid place-items-center"
                style={{
                  opacity: copied ? 1 : 0,
                  transform: copied ? "scale(1) rotate(0deg)" : "scale(.62) rotate(-16deg)",
                  transition:
                    visualMs === 0
                      ? "none"
                      : `opacity ${visualMs}ms ease, transform ${visualMs}ms cubic-bezier(.2,.8,.2,1)`,
                }}
              >
                <svg
                  width={icon}
                  height={icon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path
                    d="M5 12.5 10 17.5 19 7.5"
                    pathLength={1}
                    style={{
                      strokeDasharray: 1,
                      strokeDashoffset: copied ? 0 : 1,
                      transition:
                        visualMs === 0
                          ? "none"
                          : `stroke-dashoffset ${visualMs}ms cubic-bezier(.2,.8,.2,1)`,
                    }}
                  />
                </svg>
              </span>
            </span>
          </span>
          <span className="truncate">{buttonLabel}</span>
        </button>
      </div>
    </div>
  );
}
