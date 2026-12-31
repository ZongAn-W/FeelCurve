"use client";

import { useEffect, useMemo, useState } from "react";
import {
  StaggeredText,
  countVisibleUnits,
  resolveStagger,
  splitStaggeredText,
} from "@/components/effects/StaggeredText";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { STAGGERED } from "@/content/effects/staggered-text/constants";
import {
  readBool,
  readNumber,
  type DemoPreview,
  type Params,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

export function StaggeredTextDemo({
  params,
  locale,
  compact = false,
  preview,
  hold = false,
  onReplayClick,
}: {
  params: Params;
  locale: Locale;
  compact?: boolean;
  preview?: DemoPreview;
  hold?: boolean;
  onReplayClick?: () => void;
}) {
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const wave = params.wave === true;
  const height = readNumber(params, "height", 12);
  const period = readNumber(params, "period", 1800);
  useEffect(() => setPaused(false), [wave]);
  const [replay, setReplay] = useState(0);
  const [settled, setSettled] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const stagger = readNumber(params, "stagger", STAGGERED.defaults.stagger);
  const duration = readNumber(
    params,
    "duration",
    STAGGERED.defaults.duration,
  );
  const rise = readNumber(params, "rise", STAGGERED.defaults.rise);
  const blur = readNumber(params, "blur", STAGGERED.defaults.blur);
  const wordMode = readBool(
    params,
    "wordMode",
    STAGGERED.defaults.wordMode,
  );
  const maxDelayMs = readNumber(
    params,
    "maxDelayMs",
    STAGGERED.defaults.maxDelayMs,
  );
  const text =
    locale === "zh"
      ? "调好动效，\n复制给 AI。"
      : "Tune motion,\npaste to AI.";
  const visibleCount = useMemo(
    () => countVisibleUnits(splitStaggeredText(text, { wordMode, useIntl: hydrated })),
    [text, wordMode, hydrated],
  );
  const effectiveStagger = resolveStagger(visibleCount, stagger, maxDelayMs);
  const previewRun = preview ? preview.play + preview.replay : 0;
  const activeRun = preview ? previewRun : replay;
  const shouldAnimate = hold
    ? false
    : preview
      ? previewRun > 0 && preview.visible && !settled
      : true;

  useEffect(() => {
    if (!preview) return;
    if (previewRun === 0 || !preview.visible) {
      setSettled(true);
      return;
    }
    setSettled(false);
    const total =
      Math.max(0, visibleCount - 1) * effectiveStagger + duration + 40;
    const timer = window.setTimeout(() => setSettled(true), total);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    previewRun,
    preview?.visible,
    effectiveStagger,
    visibleCount,
    duration,
  ]);

  return (
    <div
      data-demo="staggered-text"
      data-compact={compact || undefined}
      className={
        compact
          ? "flex w-full flex-col items-center gap-4 px-5 text-center"
          : "flex flex-col items-center gap-8 px-4 text-center"
      }
    >
      <StaggeredText
        key={`${activeRun}-${shouldAnimate ? "a" : "s"}-${stagger}-${duration}-${rise}-${blur}-${wordMode ? "w" : "c"}-${maxDelayMs}`}
        wave={wave && !reduced ? { height, period, paused } : undefined}
        text={text}
        stagger={stagger}
        duration={duration}
        rise={rise}
        blur={blur}
        wordMode={wordMode}
        maxDelayMs={maxDelayMs}
        animate={shouldAnimate}
        className={compact ? "w-full max-w-[340px] text-ink" : "max-w-[640px] text-ink"}
        style={{
          fontSize: compact
            ? locale === "zh"
              ? "clamp(24px, 4vw, 30px)"
              : "clamp(22px, 3.6vw, 27px)"
            : STAGGERED.text.fontSize,
          lineHeight: compact ? 1.24 : STAGGERED.text.lineHeight,
          fontWeight: compact ? 600 : STAGGERED.text.fontWeight,
          letterSpacing: compact ? "-0.025em" : STAGGERED.text.letterSpacing,
          color: "var(--color-ink)",
        }}
      />
      {!compact && maxDelayMs > 0 && (
        <p
          data-stagger-effective
          className="text-[11px] text-muted"
        >
          {locale === "zh"
            ? `有效间隔 ${Number(effectiveStagger.toFixed(1))}ms（原间隔 ${stagger}ms，上限 ${maxDelayMs}ms）`
            : `Effective gap ${Number(effectiveStagger.toFixed(1))}ms (base ${stagger}ms, cap ${maxDelayMs}ms)`}
        </p>
      )}
      {!preview && wave && !reduced && (
        <button type="button" aria-pressed={paused} onClick={() => setPaused(v => !v)}
          className="rounded-full border border-line px-4 py-2 text-sm">
          {paused ? (locale === "zh" ? "继续" : "Resume") : (locale === "zh" ? "暂停" : "Pause")}
        </button>
      )}
      {!preview && (!wave || reduced) && (
      <button
        type="button"
        onClick={() => {
          onReplayClick?.();
          setReplay((value) => value + 1);
        }}
        className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[11px] text-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M13.2 8a5.2 5.2 0 1 1-1.6-3.7M13.2 2.6v3.2H10"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {locale === "zh" ? "重播" : "Replay"}
      </button>
      )}
    </div>
  );
}
