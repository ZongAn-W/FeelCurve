"use client";

import { useEffect, useRef, useState } from "react";
import { DigitRoller } from "@/components/effects/DigitRoller";
import { DIGIT_ROLLER } from "@/content/effects/digit-roller/constants";
import {
  readBool,
  readNumber,
  type DemoPreview,
  type Params,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

const C = DIGIT_ROLLER;

export function DigitRollerDemo({
  params,
  locale,
  compact = false,
  preview,
}: {
  params: Params;
  locale: Locale;
  compact?: boolean;
  preview?: DemoPreview;
}) {
  const duration = readNumber(params, "duration", C.defaults.duration);
  const stagger = readNumber(params, "stagger", C.defaults.stagger);
  const cycles = readNumber(params, "cycles", C.defaults.cycles);
  const carry = readBool(params, "carry", C.defaults.carry);

  const [value, setValue] = useState<number>(C.demo.base);
  const [nextIndex, setNextIndex] = useState(0);
  const [settled, setSettled] = useState(true);

  const firstRenderRef = useRef(true);
  const durationRef = useRef(duration);
  durationRef.current = duration;
  const autoTimerRef = useRef<number | null>(null);
  const hasPreview = Boolean(preview);
  const previewRun = preview ? preview.play + preview.replay : 0;
  const lastPreviewRunRef = useRef(0);

  // Show the roll once on arrival; any interaction cancels the auto demo.
  useEffect(() => {
    if (hasPreview) return;
    autoTimerRef.current = window.setTimeout(() => {
      autoTimerRef.current = null;
      setValue(C.demo.targets[0]);
      setNextIndex(1);
    }, 650);
    return () => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [hasPreview]);

  // On the home card the first roll waits for the visible threshold; replay
  // and a mid-flight hide both settle on the first target.
  useEffect(() => {
    if (!hasPreview) return;
    if (previewRun === 0) {
      setValue(C.demo.base);
      setNextIndex(0);
      return;
    }
    if (!preview?.visible) {
      setValue(C.demo.targets[0]);
      setNextIndex(1);
      return;
    }
    if (lastPreviewRunRef.current === previewRun) return;
    lastPreviewRunRef.current = previewRun;
    setValue(C.demo.base);
    setNextIndex(0);
    const timer = window.setTimeout(() => {
      setValue(C.demo.targets[0]);
      setNextIndex(1);
    }, 60);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPreview, previewRun, preview?.visible]);

  const cancelAuto = () => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  };

  // The status is demo-only: the component itself owns no timers.
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setSettled(true);
      return;
    }

    setSettled(false);
    const timer = window.setTimeout(
      () => setSettled(true),
      durationRef.current,
    );
    return () => window.clearTimeout(timer);
  }, [value]);

  const zh = locale === "zh";
  const next = () => {
    cancelAuto();
    const targets = carry ? C.demo.carryTargets : C.demo.targets;
    const target = targets[nextIndex % targets.length];
    setValue(target);
    setNextIndex((index) => (index + 1) % targets.length);
  };

  const reset = () => {
    cancelAuto();
    setValue(C.demo.base);
    setNextIndex(0);
  };

  const atBase = value === C.demo.base;

  return (
    <div
      data-demo="digit-roller"
      data-compact={compact || undefined}
      className="flex w-full max-w-[360px] flex-col gap-3"
    >
      <div className="demoSurface overflow-hidden rounded-[18px] border border-white/10 bg-[#12151a] stage-light:border-line stage-light:bg-surface px-5 pb-4 pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#bec4ce] stage-light:text-muted">
            {zh ? "本月营收" : "Monthly revenue"}
          </span>
          <span
            role="status"
            aria-live="polite"
            className="flex items-center gap-1.5 text-xs text-[#bec4ce] stage-light:text-muted"
          >
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: settled ? "var(--demo-green, #c9f45a)" : "var(--demo-warning, #f4c95a)",
                boxShadow: settled
                  ? "0 0 8px var(--demo-glow, rgba(201,244,90,0.45))"
                  : "0 0 8px rgba(244,201,90,0.35)",
              }}
            />
            {settled
              ? zh
                ? "已停稳"
                : "settled"
              : zh
                ? "滚动中"
                : "rolling"}
          </span>
        </div>

        <div
          className="mt-3 flex items-center justify-center gap-1.5"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="pb-[9px] text-[13px] font-medium text-[#bec4ce] stage-light:text-muted">
            {zh ? "¥" : "$"}
          </span>
          <DigitRoller
            value={value}
            duration={duration}
            stagger={stagger}
            cycles={cycles}
            carry={carry}
          />
        </div>
      </div>

      {!compact && (
        <div className="flex items-stretch gap-2">
          <button type="button" onClick={next} className="demoAction flex-1">
            {zh ? "换一个数字" : "Next number"}
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={atBase}
            className="demoAction disabled:cursor-not-allowed disabled:opacity-35"
          >
            {zh ? "回到起点" : "Reset"}
          </button>
        </div>
      )}
    </div>
  );
}
