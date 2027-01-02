"use client";

import { useEffect, useMemo, useState } from "react";
import { SCRAMBLE, SCRAMBLE_GLYPHS } from "../../content/effects/text-scramble/constants";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function splitGraphemes(text: string) {
  if (typeof Intl.Segmenter !== "function") return [text];
  const segments = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return Array.from(segments.segment(text), ({ segment }) => segment);
}

export function scrambleFrame(
  units: string[],
  progress: number,
  density: number,
  random = Math.random,
) {
  const revealed = Math.floor(progress * units.length);
  return units.map((unit, index) => {
    if (index < revealed || !unit.trim() || random() * 100 >= density) return unit;
    return SCRAMBLE_GLYPHS[Math.floor(random() * SCRAMBLE_GLYPHS.length)];
  });
}

type TextScrambleProps = Partial<typeof SCRAMBLE> & {
  text: string;
  replay?: number;
  paused?: boolean;
  className?: string;
};

export function TextScramble({
  text,
  className,
  replay = 0,
  paused = false,
  duration = SCRAMBLE.duration,
  frequency = SCRAMBLE.frequency,
  density = SCRAMBLE.density,
}: TextScrambleProps) {
  const reduced = useReducedMotion();
  const units = useMemo(() => splitGraphemes(text), [text]);
  const [frame, setFrame] = useState<string[] | null>(null);

  useEffect(() => {
    if (paused || reduced || !text || !(density > 0 && duration > 0 && frequency > 0) ||
        typeof Intl.Segmenter !== "function") {
      setFrame(null);
      return;
    }
    const start = performance.now();
    const interval = 1000 / frequency;
    let timer: number;
    let frameId: number;
    function update() {
      const elapsed = performance.now() - start;
      if (elapsed >= duration) {
        setFrame(null);
        return;
      }
      setFrame(scrambleFrame(units, elapsed / duration, density));
      // Wake only for the next glyph change. Derive each deadline from the
      // original start so a delayed frame never stretches the sequence.
      const deadline = Math.min(duration, (Math.floor(elapsed / interval) + 1) * interval);
      timer = window.setTimeout(() => {
        frameId = requestAnimationFrame(update);
      }, Math.ceil(deadline - elapsed));
    }
    update();
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frameId);
    };
  }, [units, text, replay, duration, frequency, density, reduced, paused]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="whitespace-pre-wrap">
        {reduced || paused || typeof Intl.Segmenter !== "function"
          ? text
          : units.map((unit, i) => {
              if (!unit.trim()) return unit;
              const changing = frame && frame[i] !== unit;
              return (
                <span key={i} className="relative inline-block">
                  <span className={changing ? "invisible" : undefined}>{unit}</span>
                  {changing && (
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[0.84em] text-muted">
                      {frame[i]}
                    </span>
                  )}
                </span>
              );
            })}
      </span>
    </span>
  );
}
