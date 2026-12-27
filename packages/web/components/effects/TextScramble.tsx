"use client";

import { useEffect, useMemo, useState } from "react";
import { SCRAMBLE, SCRAMBLE_GLYPHS } from "@/content/effects/text-scramble/constants";
import { useReducedMotion } from "@/lib/use-reduced-motion";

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
  className?: string;
};

export function TextScramble({
  text,
  className,
  replay = 0,
  duration = SCRAMBLE.duration,
  frequency = SCRAMBLE.frequency,
  density = SCRAMBLE.density,
}: TextScrambleProps) {
  const reduced = useReducedMotion();
  const units = useMemo(() => splitGraphemes(text), [text]);
  const [frame, setFrame] = useState<string[] | null>(null);

  useEffect(() => {
    if (reduced || !text || !density || typeof Intl.Segmenter !== "function") {
      setFrame(null);
      return;
    }
    const start = performance.now();
    let tick = -1;
    let id: number;
    function update(now: number) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= duration) {
        setFrame(null);
        return;
      }
      const nextTick = Math.floor((elapsed * frequency) / 1000);
      if (nextTick !== tick) {
        tick = nextTick;
        setFrame(scrambleFrame(units, elapsed / duration, density));
      }
      id = requestAnimationFrame(update);
    }
    update(start);
    return () => cancelAnimationFrame(id);
  }, [units, text, replay, duration, frequency, density, reduced]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="whitespace-pre-wrap">
        {reduced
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
