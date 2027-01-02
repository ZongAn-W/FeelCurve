"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ScrollScene, type SceneProps } from "./ScrollScene";

export function parallaxStep(position: number, target: number, elapsed: number, lag: number) {
  if (lag <= 0) return target;
  const next = target + (position - target) * Math.exp(-Math.max(0, elapsed) / lag);
  return Math.abs(next - target) < 0.05 ? target : next;
}

function Layers({ target, lag, ratio, children }: {
  target: number;
  lag: number;
  ratio: number;
  children: ReactNode[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const offset = useRef(target);
  const destination = useRef(target);
  const frame = useRef<number | null>(null);
  const drive = useRef<(value: number) => void>(() => {});

  // A new scroll position only retargets the current frame loop. Updating
  // transforms directly avoids rendering the SVG tree on each settling frame.
  useLayoutEffect(() => {
    const layers = root.current!.children;
    const speeds = Array.from(layers, (_, i) =>
      (1 + (ratio - 1) * i / Math.max(1, layers.length - 1)) / ratio,
    );
    function paint(value: number) {
      offset.current = value;
      speeds.forEach((speed, i) => {
        const layer = layers[i] as HTMLElement;
        layer.style.transform = `translateY(${-value * speed}px)`;
      });
    }
    let previous = 0;
    function tick(now: number) {
      const next = parallaxStep(offset.current, destination.current, now - previous, lag);
      previous = now;
      paint(next);
      frame.current = next === destination.current ? null : requestAnimationFrame(tick);
    }
    const update = (value: number) => {
      destination.current = value;
      if (!lag) paint(value);
      else if (frame.current === null && value !== offset.current) {
        previous = performance.now();
        frame.current = requestAnimationFrame(tick);
      }
    };
    drive.current = update;
    paint(offset.current);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [lag, ratio, children.length]);

  useLayoutEffect(() => {
    drive.current(target);
  }, [target, lag, ratio, children.length]);

  return (
    <div ref={root} aria-hidden className="absolute inset-0">
      {children.map((layer, index) => (
        <div key={index} className="absolute inset-0">{layer}</div>
      ))}
    </div>
  );
}

export function ScrollParallax({
  layers, title, ratio, travel, lag, ...scene
}: SceneProps & { layers: ReactNode[]; title: string; ratio: number; travel: number; lag: number }) {
  return (
    <ScrollScene {...scene} preserveProgress>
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
