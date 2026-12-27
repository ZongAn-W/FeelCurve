"use client";

import type { ReactNode } from "react";
import { ScrollScene, type SceneProps } from "./ScrollScene";

export function zoomPose(progress: number, start: number, radius: number) {
  return { scale: start + (1 - start) * progress, radius: radius * (1 - progress) };
}

export function ScrollImageZoom({
  children, start, radius, ...scene
}: SceneProps & { children: ReactNode; start: number; radius: number }) {
  return (
    <ScrollScene {...scene}>
      {(progress, reduced) => {
        const pose = zoomPose(reduced ? 1 : progress, start, radius);
        return (
          <div
            className="size-full origin-center overflow-hidden"
            style={{ transform: `scale(${pose.scale})`, borderRadius: pose.radius }}
          >
            {children}
          </div>
        );
      }}
    </ScrollScene>
  );
}
