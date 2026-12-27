"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollScene, type SceneProps } from "./ScrollScene";

function Layers({ target, lag, ratio, children }: {
  target: number;
  lag: number;
  ratio: number;
  children: ReactNode[];
}) {
  const [position, setPosition] = useState(target);
  const current = useRef(target);
  const previous = useRef<number | null>(null);
  useEffect(() => {
    if (!lag || current.current === target) {
      previous.current = null;
      current.current = target;
      setPosition(target);
      return;
    }
    // Keep elapsed time across scroll events even when a new target arrives
    // before the pending frame runs.
    previous.current ??= performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const elapsed = Math.max(0, now - (previous.current ?? now));
      const weight = 1 - Math.exp(-elapsed / lag);
      const next = current.current + (target - current.current) * weight;
      const settled = Math.abs(next - target) < 0.05;
      previous.current = settled ? null : now;
      current.current = settled ? target : next;
      setPosition(current.current);
      if (!settled) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [lag, target]);
  const offset = lag ? position : target;
  return children.map((layer, index) => {
    const speed = (1 + (ratio - 1) * index / Math.max(1, children.length - 1)) / ratio;
    return (
      <div key={index} className="absolute inset-0" style={{ transform: `translateY(${-offset * speed}px)` }}>
        {layer}
      </div>
    );
  });
}

export function ScrollParallax({
  layers, title, ratio, travel, lag, ...scene
}: SceneProps & { layers: ReactNode[]; title: string; ratio: number; travel: number; lag: number }) {
  return (
    <ScrollScene {...scene}>
      {(progress, reduced) => (
        <div role="img" aria-label={title} className="size-full">
          <Layers target={reduced ? 0 : progress * travel} ratio={ratio} lag={reduced ? 0 : lag}>
            {layers}
          </Layers>
        </div>
      )}
    </ScrollScene>
  );
}
