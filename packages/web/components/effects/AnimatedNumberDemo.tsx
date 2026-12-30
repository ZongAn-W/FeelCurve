"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { AnimatedNumber } from "@/components/effects/AnimatedNumber";
import { ANIMATED_NUMBER } from "@/content/effects/animated-number/constants";
import {
  readBool,
  readNumber,
  type DemoPreview,
  type Params,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

const C = ANIMATED_NUMBER;

function formatDelta(delta: number): string {
  const abs = Math.abs(delta).toLocaleString("en-US");
  return `${delta > 0 ? "+" : "−"}${abs}`;
}

export function AnimatedNumberDemo({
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
  const precision = readNumber(params, "precision", C.defaults.precision);
  const separators = readBool(params, "separators", C.defaults.separators);
  const adaptiveDuration = readBool(
    params,
    "adaptiveDuration",
    C.defaults.adaptiveDuration,
  );

  const [value, setValue] = useState(preview ? C.demo.base : 0);
  const [deltaIndex, setDeltaIndex] = useState(0);
  const [nonFinite, setNonFinite] = useState(false);

  const previewRun = preview ? preview.play + preview.replay : 0;
  const reduced = useReducedMotion();
  const previewPaused = preview && (!preview.visible || reduced);
  const [priming, setPriming] = useState(false);

  // Without preview the first paint is static and the counter counts up on mount.
  // With preview it keeps the readable final value until the first visible play.
  useEffect(() => {
    if (!preview) {
      setValue(C.demo.base);
      return;
    }
    if (previewRun === 0 || previewPaused) {
      setPriming(false);
      setValue(C.demo.base);
      return;
    }
    setPriming(true);
    setValue(0);
    const timer = window.setTimeout(() => {
      setPriming(false);
      setValue(C.demo.base);
    }, 40);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewRun, previewPaused]);

  const zh = locale === "zh";
  const nextDelta = C.demo.deltas[deltaIndex];

  const applyDelta = () => {
    // clicking while NaN is showing recovers to the live value
    if (nonFinite) {
      setNonFinite(false);
      setDeltaIndex(0);
      setValue(C.demo.base);
      return;
    }
    setDeltaIndex((index) => (index + 1) % C.demo.deltas.length);
    setValue((current) => {
      const from = Number.isFinite(current) ? current : 0;
      const next = from + C.demo.deltas[deltaIndex];
      return Math.round(
        Math.min(C.demo.max, Math.max(C.demo.min, next)),
      );
    });
  };

  const reset = () => {
    setNonFinite(false);
    setDeltaIndex(0);
    setValue(0);
  };

  const toggleNonFinite = () => {
    if (nonFinite) {
      setNonFinite(false);
      setDeltaIndex(0);
      setValue(C.demo.base);
      return;
    }
    setNonFinite(true);
    setValue(Number.NaN);
  };

  const refreshLabel = nonFinite
    ? zh
      ? "恢复实时值"
      : "Restore live value"
    : zh
      ? `刷新 ${formatDelta(nextDelta)}`
      : `Refresh ${formatDelta(nextDelta)}`;

  return (
    <div
      data-demo="animated-number"
      data-compact={compact || undefined}
      className="flex w-full max-w-[340px] flex-col gap-3"
    >
      <div className="demoSurface overflow-hidden rounded-[18px] border border-white/10 bg-[#12151a] stage-light:border-line stage-light:bg-surface px-4 pb-3.5 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#bec4ce] stage-light:text-muted">
            {zh ? "本月营收" : "Monthly revenue"}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-[#bec4ce] stage-light:text-muted">
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: nonFinite ? "var(--demo-warning, rgba(244,201,90,0.9))" : "var(--demo-green, #c9f45a)",
                boxShadow: nonFinite
                  ? "none"
                  : "0 0 8px var(--demo-glow, rgba(201,244,90,0.45))",
              }}
            />
            {nonFinite
              ? zh
                ? "非有限值"
                : "non-finite"
              : zh
                ? "实时"
                : "live"}
          </span>
        </div>

        <div className="mt-2.5 flex h-[50px] items-end gap-1 [container-type:inline-size]">
          <span className="pb-[3px] text-[13px] font-medium text-[#bec4ce] stage-light:text-muted">
            {zh ? "¥" : "$"}
          </span>
          <AnimatedNumber
            value={value}
            duration={priming || previewPaused ? 0 : duration}
            precision={precision}
            separators={separators}
            adaptiveDuration={adaptiveDuration}
            className="text-ink"
            style={{
              fontSize: `min(${C.display.fontSize}px, 17cqi)`,
              fontWeight: C.display.fontWeight,
              letterSpacing: C.display.letterSpacing,
              lineHeight: C.display.lineHeight,
              color: `var(--demo-text, ${C.display.color})`,
            }}
          />
        </div>
      </div>

      {!compact && (
        <>
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={applyDelta}
              className="demoAction flex-1"
            >
              {refreshLabel}
            </button>
            <button
              type="button"
              onClick={reset}
              className="demoAction"
            >
              {zh ? "归零" : "Reset"}
            </button>
          </div>

          <button
            type="button"
            aria-pressed={nonFinite}
            onClick={toggleNonFinite}
            className="demoAction"
          >
            {nonFinite
              ? zh ? "恢复数字" : "Restore number"
              : zh ? "传入 NaN" : "Pass NaN"}
          </button>
        </>
      )}
    </div>
  );
}
