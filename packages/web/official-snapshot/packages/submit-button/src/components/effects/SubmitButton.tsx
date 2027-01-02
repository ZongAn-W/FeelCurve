"use client";

import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { Locale } from "../../lib/i18n";
import { SUBMIT } from "../../content/effects/submit-button/constants";

type Phase = "idle" | "shrinking" | "loading" | "success" | "error";

type SubmitRound = {
  shrinkMs: number;
  checkMs: number;
  bounceMs: number;
  successMs: number;
  simulateError: boolean;
  breathe: boolean;
};

export type SubmitButtonProps = {
  /** label-out duration, ms @default 300 */
  shrinkMs?: number;
  /** check stroke duration, ms @default 280 */
  checkMs?: number;
  /** landing overshoot duration, ms @default 460 */
  bounceMs?: number;
  /** how long the success frame is held, ms @default 900 */
  successMs?: number;
  /** pulse the loading ring @default true */
  breathe?: boolean;
  /** resolve the submit as a failure instead of a success */
  simulateError?: boolean;
  locale?: Locale;
  light?: boolean;
  className?: string;
  /** fired once the success / error frame is reached */
  onSettled?: (result: "success" | "error") => void;
};

const RING_RADIUS = (SUBMIT.ring.size - SUBMIT.ring.stroke) / 2;
const RING_CENTER = SUBMIT.ring.size / 2;

export function SubmitButton({
  shrinkMs = SUBMIT.defaults.shrinkMs,
  checkMs = SUBMIT.defaults.checkMs,
  bounceMs = SUBMIT.defaults.bounceMs,
  successMs = SUBMIT.defaults.successMs,
  breathe = SUBMIT.defaults.breathe,
  simulateError = false,
  light = false,
  locale = "zh",
  className = "",
  onSettled,
}: SubmitButtonProps) {
  const reduced = useReducedMotion();
  const instant = reduced === true;
  const [phase, setPhase] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const timer = useRef<number | null>(null);
  const settled = useRef(onSettled);
  settled.current = onSettled;
  // A click captures its own result and timing window. Changing sliders or the
  // failure switch during the run must not restart or rewrite this round.
  const round = useRef<SubmitRound>({
    shrinkMs,
    checkMs,
    bounceMs,
    successMs,
    simulateError,
    breathe,
  });
  const settle = useCallback(() => {
    const result = round.current.simulateError ? "error" : "success";
    phaseRef.current = result;
    setPhase(result);
    settled.current?.(result);
  }, []);

  const skipLoading = instant && (phase === "shrinking" || phase === "loading");
  useEffect(() => {
    if (phase === "idle") return;
    if (skipLoading) {
      if (phaseRef.current === phase) settle();
      return;
    }
    let delay = 0;
    if (phase === "shrinking") {
      delay = round.current.shrinkMs;
    } else if (phase === "loading") {
      delay = SUBMIT.timeline.loadingMs;
    } else if (phase === "success") {
      delay = round.current.successMs;
    } else {
      delay = SUBMIT.timeline.errorMs;
    }
    timer.current = window.setTimeout(() => {
      timer.current = null;
      if (phase === "shrinking") {
        phaseRef.current = "loading";
        setPhase("loading");
      } else if (phase === "loading") {
        settle();
      } else {
        phaseRef.current = "idle";
        setPhase("idle");
      }
    }, delay);

    return () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
    };
  }, [phase, skipLoading, settle]);

  const run = useCallback(() => {
    if (phaseRef.current !== "idle") return;
    round.current = { shrinkMs, checkMs, bounceMs, successMs, simulateError, breathe };
    if (instant) {
      settle();
      return;
    }
    phaseRef.current = "shrinking";
    setPhase("shrinking");
  }, [instant, shrinkMs, checkMs, bounceMs, successMs, simulateError, breathe, settle]);

  const frozen = round.current;

  const label = locale === "en" ? "Submit" : "提交";
  const statusText =
    phase === "loading"
      ? locale === "en"
        ? "Submitting"
        : "正在提交"
      : phase === "success"
        ? locale === "en"
          ? "Submitted"
          : "提交成功"
        : phase === "error"
          ? locale === "en"
            ? "Submit failed"
            : "提交失败"
          : "";

  const colors =
    phase === "success"
      ? {
          backgroundColor: SUBMIT.success.background,
          borderColor: SUBMIT.success.border,
          color: light ? "#126738" : SUBMIT.success.color,
        }
      : phase === "error"
        ? {
            backgroundColor: SUBMIT.failure.background,
            borderColor: SUBMIT.failure.border,
            color: light ? "#b42318" : SUBMIT.failure.color,
          }
        : {
            backgroundColor: SUBMIT.idle.background,
            borderColor: SUBMIT.idle.border,
            color: light ? "#192232" : SUBMIT.idle.color,
          };

  return (
    <motion.button
      type="button"
      tabIndex={0}
      onClick={run}
      aria-busy={phase === "shrinking" || phase === "loading"}
      aria-disabled={phase !== "idle"}
      aria-label={locale === "en" ? "Submit form" : "提交表单"}
      data-phase={phase}
      className={`relative inline-flex select-none items-center justify-center overflow-hidden border outline-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#C9F45A] ${className}`}
      style={{
        width: SUBMIT.button.width,
        height: SUBMIT.button.height,
        borderRadius: SUBMIT.button.radius,
        fontSize: SUBMIT.button.fontSize,
        fontWeight: SUBMIT.button.fontWeight,
        letterSpacing: SUBMIT.button.letterSpacing,
        paddingInline: SUBMIT.button.paddingX,
        boxShadow: phase === "success" ? SUBMIT.success.glow : "none",
      }}
      animate={{
        ...colors,
        scale: phase === "success" && !instant ? [...SUBMIT.success.scale] : 1,
      }}
      transition={
        instant
          ? { duration: 0 }
          : {
              backgroundColor: { duration: 0.18 },
              borderColor: { duration: 0.18 },
              color: { duration: 0.18 },
              scale:
                phase === "success"
                  ? {
                      duration:
                        Math.min(frozen.bounceMs, frozen.successMs) / 1000,
                      times: [0, 0.5, 1],
                      ease: "easeOut",
                    }
                  : { duration: 0.18 },
            }
      }
      whileHover={
        phase === "idle" && !instant
          ? { borderColor: SUBMIT.idle.hoverBorder }
          : undefined
      }
      whileTap={phase === "idle" && !instant ? { scale: 0.985 } : undefined}
    >
      <motion.span
        className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5"
        animate={{
          opacity: phase === "idle" ? 1 : 0,
          scale: phase === "idle" || instant ? 1 : 0.82,
        }}
        transition={
          instant ? { duration: 0 } : { duration: frozen.shrinkMs / 1000, ease: "easeOut" }
        }
      >
        {label}
      </motion.span>

      {phase === "loading" && !instant ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={
            frozen.breathe
              ? { opacity: [1, SUBMIT.breathe.opacityLow, 1], scale: [1, SUBMIT.breathe.scale, 1] }
              : { opacity: 1, scale: 1 }
          }
          transition={
            frozen.breathe
              ? { duration: SUBMIT.breathe.ms / 1000, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.12 }
          }
        >
          <motion.svg
            width={SUBMIT.ring.size}
            height={SUBMIT.ring.size}
            viewBox={`0 0 ${SUBMIT.ring.size} ${SUBMIT.ring.size}`}
            fill="none"
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{
              rotate: {
                duration: SUBMIT.timeline.spinMs / 1000,
                repeat: Infinity,
                ease: "linear",
              },
            }}
          >
            <circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={RING_RADIUS}
              stroke={light ? "#dbe5d2" : SUBMIT.ring.track}
              strokeWidth={SUBMIT.ring.stroke}
            />
            <circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={RING_RADIUS}
              stroke={light ? "#407317" : "#c9f45a"}
              strokeWidth={SUBMIT.ring.stroke}
              strokeLinecap="round"
              strokeDasharray={`${SUBMIT.ring.dash} ${SUBMIT.ring.gap}`}
            />
          </motion.svg>
        </motion.span>
      ) : null}

      {phase === "success" ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          initial={{ opacity: instant ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: instant ? 0 : 0.1 }}
        >
          <svg
            width={SUBMIT.check.size}
            height={SUBMIT.check.size}
            viewBox={`0 0 ${SUBMIT.check.viewBox} ${SUBMIT.check.viewBox}`}
            fill="none"
          >
            <motion.path
              d="M5.2 12.4 9.9 17.1 18.8 7.4"
              stroke="currentColor"
              strokeWidth={SUBMIT.check.stroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: instant ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: instant ? 0 : frozen.checkMs / 1000,
                ease: "easeOut",
              }}
            />
          </svg>
        </motion.span>
      ) : null}

      {phase === "error" ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          initial={{ opacity: instant ? 1 : 0, scale: instant ? 1 : 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: instant ? 0 : 0.14, ease: "easeOut" }}
        >
          <svg
            width={SUBMIT.error.size}
            height={SUBMIT.error.size}
            viewBox={`0 0 ${SUBMIT.check.viewBox} ${SUBMIT.check.viewBox}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={SUBMIT.error.stroke}
            strokeLinecap="round"
          >
            <path d="M7 7 17 17" />
            <path d="M17 7 7 17" />
          </svg>
        </motion.span>
      ) : null}

      <span className="sr-only" aria-live="polite">
        {statusText}
      </span>
    </motion.button>
  );
}
