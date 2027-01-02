"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { STAGGERED } from "../../content/effects/staggered-text/constants";

const CJK =
  /[\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;

const REDUCED_MOTION_CSS = `
@keyframes fc-stagger-wave {
  0%, 100% { translate: 0 0; }
  25% { translate: 0 calc(-1 * var(--wave-height)); }
  75% { translate: 0 var(--wave-height); }
}
@media (prefers-reduced-motion: reduce) {
  .staggered-unit { animation: none !important; opacity: 1 !important; filter: none !important; transform: none !important; }
}`;

const INVISIBLE = /^[\s\u200b-\u200d\u2060\ufeff]+$/u;
const MARK = /\p{M}/u;

export type StaggerUnit = {
  text: string;
  visible: boolean;
};

export type StaggeredTextOptions = {
  /** Split Chinese into words as well. Latin still splits per word. */
  wordMode?: boolean;
  /** Use Intl.Segmenter after hydration (server output stays deterministic). */
  useIntl?: boolean;
};

function isVisible(text: string) {
  return !INVISIBLE.test(text);
}

function fallbackGraphemes(line: string): string[] {
  const units: string[] = [];
  for (const char of Array.from(line)) {
    const previous = units[units.length - 1];
    if (
      previous !== undefined &&
      (MARK.test(char) ||
        char === "\uFE0E" ||
        char === "\uFE0F" ||
        char === "\u200D" ||
        previous.endsWith("\u200D"))
    ) {
      units[units.length - 1] = previous + char;
    } else {
      units.push(char);
    }
  }
  return units;
}

function graphemes(line: string, useIntl: boolean): string[] {
  if (!useIntl || typeof Intl.Segmenter !== "function") {
    return fallbackGraphemes(line);
  }
  try {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    return Array.from(segmenter.segment(line), (part) => part.segment);
  } catch {
    return fallbackGraphemes(line);
  }
}

function splitDefault(parts: string[]): StaggerUnit[] {
  const units: StaggerUnit[] = [];
  let buffer = "";
  const flush = () => {
    if (buffer) {
      units.push({ text: buffer, visible: true });
      buffer = "";
    }
  };
  for (const part of parts) {
    if (!isVisible(part)) {
      flush();
      units.push({ text: part, visible: false });
    } else if (CJK.test(part)) {
      flush();
      units.push({ text: part, visible: true });
    } else {
      buffer += part;
    }
  }
  flush();
  return units;
}

function splitChineseWords(run: string, useIntl: boolean): StaggerUnit[] {
  if (!useIntl || typeof Intl.Segmenter !== "function") {
    return [{ text: run, visible: true }];
  }
  try {
    const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
    return Array.from(segmenter.segment(run), (part) => ({
      text: part.segment,
      visible: isVisible(part.segment),
    }));
  } catch {
    return [{ text: run, visible: true }];
  }
}

function splitLine(line: string, options: StaggeredTextOptions): StaggerUnit[] {
  const useIntl = options.useIntl ?? false;
  const parts = graphemes(line, useIntl);
  if (!options.wordMode) return splitDefault(parts);

  const units: StaggerUnit[] = [];
  let run: string[] = [];
  let runIsCJK = false;
  const flush = () => {
    if (!run.length) return;
    if (runIsCJK) {
      units.push(...splitChineseWords(run.join(""), useIntl));
    } else {
      units.push(...splitDefault(run));
    }
    run = [];
  };
  for (const part of parts) {
    if (!isVisible(part)) {
      flush();
      units.push({ text: part, visible: false });
      continue;
    }
    const partIsCJK = CJK.test(part);
    if (run.length && partIsCJK !== runIsCJK) flush();
    runIsCJK = partIsCJK;
    run.push(part);
  }
  flush();
  return units;
}

/** Split text into display lines and animated units without losing whitespace. */
export function splitStaggeredText(
  text: string,
  options: StaggeredTextOptions = {},
): StaggerUnit[][] {
  return text.split(/\r\n?|\n/).map((line) => splitLine(line, options));
}

export function countVisibleUnits(lines: StaggerUnit[][]): number {
  return lines.reduce(
    (count, line) =>
      count + line.filter((unit) => unit.visible).length,
    0,
  );
}

export function resolveStagger(
  visibleCount: number,
  stagger: number,
  maxDelayMs: number,
): number {
  if (visibleCount <= 1 || maxDelayMs <= 0) return stagger;
  return Math.min(stagger, maxDelayMs / (visibleCount - 1));
}

export type StaggeredTextProps = {
  text: string;
  /** delay between units, in ms */
  stagger?: number;
  /** per-unit animation duration, in ms */
  duration?: number;
  /** initial vertical offset, in px */
  rise?: number;
  /** initial blur, in px */
  blur?: number;
  /** Split Chinese into words as well; Latin keeps splitting per word. */
  wordMode?: boolean;
  /** Upper bound for the first-to-last visible unit delay; 0 means no cap. */
  maxDelayMs?: number;
  wave?: { height: number; period: number; paused: boolean };
  className?: string;
  style?: CSSProperties;
  /** When false the final state is rendered immediately (preview waiting / reduced). */
  animate?: boolean;
};

export function StaggeredText({
  text,
  stagger = STAGGERED.defaults.stagger,
  duration = STAGGERED.defaults.duration,
  rise = STAGGERED.defaults.rise,
  blur = STAGGERED.defaults.blur,
  wordMode = STAGGERED.defaults.wordMode,
  maxDelayMs = STAGGERED.defaults.maxDelayMs,
  wave,
  className,
  style,
  animate = true,
}: StaggeredTextProps) {
  // Intl.Segmenter data can differ between the server and browser. Render the
  // deterministic fallback first, then upgrade to Intl segmentation after
  // hydration so the first client render always matches the server markup.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const reduced = useReducedMotion();
  const lines = useMemo(
    () => splitStaggeredText(text, { wordMode, useIntl: hydrated }),
    [text, wordMode, hydrated],
  );
  const visibleCount = countVisibleUnits(lines);
  const effectiveStagger = resolveStagger(visibleCount, stagger, maxDelayMs);
  const safeBlur = Math.max(0, blur);
  const label = text.replace(/\r\n?|\n/g, " ");

  const revealMs = Math.max(0, visibleCount - 1) * effectiveStagger + duration;
  let cursor = 0;
  // Restart the sequence if Intl segmentation changes the number of units.
  // Otherwise Motion can reuse delays from the fallback text on replay.
  return (
    <p
      key={visibleCount}
      data-demo="staggered-text"
      data-visible-units={visibleCount}
      data-effective-stagger={effectiveStagger}
      className={className}
      style={wave ? {
        ...style,
        "--wave-height": wave.height + "px",
        lineHeight: "calc(1.15em + " + 2 * wave.height + "px)",
      } as CSSProperties : style}
      aria-label={label}
    >
      <style>{REDUCED_MOTION_CSS}</style>
      {lines.map((line, lineIndex) => {
        return (
          <span key={lineIndex} className="block" aria-hidden>
            {line.length === 0 ? (
              <>&nbsp;</>
            ) : (
              line.map((unit, unitIndex) => {
                if (!unit.visible) {
                  return (
                    <span
                      key={unitIndex}
                      className="inline-block whitespace-pre"
                    >
                      {unit.text}
                    </span>
                  );
                }
                if (!animate || (hydrated && reduced)) {
                  return (
                    <span key={unitIndex} className="staggered-unit inline-block whitespace-pre">
                      {unit.text}
                    </span>
                  );
                }
                const delay = (cursor * effectiveStagger) / 1000;
                const waveDelay = revealMs + cursor * (wave?.period ?? 0) / 9;
                cursor += 1;
                return (
                  <motion.span
                    key={unitIndex}
                    className="staggered-unit inline-block whitespace-pre"
                    style={wave ? {
                      animation: "fc-stagger-wave " + wave.period + "ms linear " + waveDelay + "ms infinite",
                      animationPlayState: wave.paused ? "paused" : "running",
                    } : undefined}
                    initial={{
                      opacity: 0,
                      y: rise,
                      ...(safeBlur > 0 ? { filter: `blur(${safeBlur}px)` } : {}),
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      ...(safeBlur > 0 ? { filter: "blur(0px)" } : {}),
                    }}
                    transition={{
                      duration: duration / 1000,
                      delay,
                      ease: STAGGERED.easingPoints,
                      ...(safeBlur > 0
                        ? {
                            filter: {
                              duration: (duration * 0.7) / 1000,
                              delay,
                              ease: STAGGERED.easingPoints,
                            },
                          }
                        : {}),
                    }}
                  >
                    {unit.text}
                  </motion.span>
                );
              })
            )}
          </span>
        );
      })}
    </p>
  );
}
