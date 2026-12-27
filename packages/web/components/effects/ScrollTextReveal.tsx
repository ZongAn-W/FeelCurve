"use client";

import { clampProgress, ScrollScene, type SceneProps } from "./ScrollScene";

// Attach spaces and punctuation to the preceding word so scrolling never
// spends a whole step on an invisible space.
export function readingUnits(text: string) {
  if (typeof Intl.Segmenter !== "function") return [text];
  const words = new Intl.Segmenter("und", { granularity: "word" });
  const graphemes = new Intl.Segmenter("und", { granularity: "grapheme" });
  const units: string[] = [];
  for (const { segment, isWordLike } of words.segment(text)) {
    if (/\p{Script=Han}/u.test(segment)) {
      for (const part of graphemes.segment(segment)) units.push(part.segment);
    } else if (!isWordLike && units.length) {
      units[units.length - 1] += segment;
    } else {
      units.push(segment);
    }
  }
  return units;
}

export function unitLight(index: number, count: number, progress: number, width: number) {
  return clampProgress((progress * (count - 1 + width) - index) / width);
}

export function ScrollTextReveal({
  text, opacity, width, blur, ...scene
}: SceneProps & { text: string; opacity: number; width: number; blur: number }) {
  const units = readingUnits(text);
  return (
    <ScrollScene {...scene}>
      {(progress, reduced) => (
        <p className="flex h-full items-center px-[6%] text-ink">
          <span className="sr-only">{text}</span>
          <span aria-hidden className={`font-semibold text-balance ${scene.compact ? "text-[21px]/[1.45]" : "text-[clamp(22px,3vw,32px)]/[1.5]"}`}>
            {units.map((unit, i) => {
              const light = reduced ? 1 : unitLight(i, units.length, progress, width);
              return (
                <span
                  key={i}
                  style={{
                    opacity: (opacity / 100) + (1 - opacity / 100) * light,
                    filter: `blur(${blur * (1 - light)}px)`,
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
