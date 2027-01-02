"use client";

import type { ReactNode } from "react";
import { clampProgress, ScrollScene, type SceneProps } from "./ScrollScene";

export function zoomPose(progress: number, start: number, radius: number) {
  const p = clampProgress(progress);
  return { scale: start + (1 - start) * p, radius: radius * (1 - p) };
}

export function ScrollImageZoom({
  children, start, radius, ...scene
}: SceneProps & { children: ReactNode; start: number; radius: number }) {
  return (
    <ScrollScene {...scene} preserveProgress>
      {(progress, reduced) => {
        const pose = zoomPose(reduced ? 1 : progress, start, radius);
        return (
          <div
            className="size-full origin-center overflow-hidden"
            style={{
              transform: pose.scale === 1 ? "none" : `scale(${pose.scale})`,
              borderRadius: pose.radius,
            }}
          >
            {children}
          </div>
        );
      }}
    </ScrollScene>
  );
}
