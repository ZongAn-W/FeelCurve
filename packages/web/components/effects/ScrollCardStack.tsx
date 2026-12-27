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
  const last = cards.length - 1;
  const height = sceneHeight(scene.compact);
  return (
    <ScrollScene
      {...scene}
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
                  height: `calc(100% - ${last * gap}px)`,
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
