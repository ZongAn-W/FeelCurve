"use client";

import { useMemo } from "react";
import { clampProgress, ScrollScene, type SceneProps } from "./ScrollScene";

// Attach spaces and punctuation to the preceding word so scrolling never
// spends a whole step on an invisible space.
export function readingUnits(text: string) {
  if (typeof Intl.Segmenter !== "function") return [text];
  const words = new Intl.Segmenter("und", { granularity: "word" });
  const graphemes = new Intl.Segmenter("und", { granularity: "grapheme" });
  const units: string[] = [];
  let prefix = "";
  for (const { segment, isWordLike } of words.segment(text)) {
    if (/\p{Script=Han}/u.test(segment)) {
      for (const part of graphemes.segment(segment)) {
        units.push(prefix + part.segment);
        prefix = "";
      }
    } else if (!isWordLike && /^[\s\p{P}]+$/u.test(segment)) {
      if (units.length) units[units.length - 1] += segment;
      else prefix += segment;
    } else {
      units.push(prefix + segment);
      prefix = "";
    }
  }
  if (prefix) units.push(prefix);
  return units;
}

export function unitLight(index: number, count: number, progress: number, width: number) {
  return clampProgress((progress * (count - 1 + width) - index) / width);
}

export function ScrollTextReveal({
  text, opacity, width, blur, ...scene
}: SceneProps & { text: string; opacity: number; width: number; blur: number }) {
  const units = useMemo(() => readingUnits(text), [text]);
  return (
    <ScrollScene {...scene} preserveProgress>
      {(progress, reduced) => (
        <p className="flex h-full items-center px-[6%] text-ink [container-type:inline-size]">
          <span className="sr-only">{text}</span>
          <span aria-hidden className={`font-semibold text-balance whitespace-pre-wrap ${scene.compact ? "text-[clamp(16px,8cqi,21px)]/[1.4]" : "text-[clamp(18px,9cqi,32px)]/[1.45]"}`}>
            {units.map((unit, i) => {
              const light = reduced ? 1 : unitLight(i, units.length, progress, width);
              return (
                <span
                  key={i}
                  style={{
                    opacity: (opacity / 100) + (1 - opacity / 100) * light,
                    filter: light === 1 || !blur ? "none" : `blur(${blur * (1 - light)}px)`,
                  }}
                >{unit}</span>
              );
            })}
          </span>
        </p>
      )}
    </ScrollScene>
  );
}
