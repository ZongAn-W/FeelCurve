"use client";

import type { ReactNode } from "react";
import { clampProgress, sceneHeight, ScrollScene, type SceneProps } from "./ScrollScene";

export function cardPose(i: number, phase: number, gap: number, scale: number) {
  const depth = Math.max(0, phase - i);
  return {
    entry: clampProgress(i - phase),
    y: i * gap,
    scale: scale ** depth,
  };
}

export function ScrollCardStack({
  cards, gap, scale, ...scene
}: SceneProps & { cards: ReactNode[]; gap: number; scale: number }) {
  const last = Math.max(0, cards.length - 1);
  const height = sceneHeight(scene.compact);
  return (
    <ScrollScene
      {...scene}
      preserveProgress
      reducedContent={
        <ol className="grid gap-3">
          {cards.map((card, i) => <li style={{ height }} key={i}>{card}</li>)}
        </ol>
      }
    >
      {(progress) => (
        <ol className="relative mx-auto! h-full w-[88%]">
          {cards.map((card, i) => {
            const pose = cardPose(i, progress * last, gap, scale);
            return (
              <li
                key={i}
                className="absolute inset-x-0 top-0 origin-top"
                style={{
                  height: height - last * gap,
                  // Keep every item in reading order, but skip painting the
                  // artwork and shadows while the card is below the viewport.
                  opacity: pose.entry === 1 ? 0 : 1,
                  pointerEvents: pose.entry === 1 ? "none" : "auto",
                  transform: `translateY(${pose.y + pose.entry * (height - pose.y)}px) scale(${pose.scale})`,
                }}
              >{card}</li>
            );
          })}
        </ol>
      )}
    </ScrollScene>
  );
}
