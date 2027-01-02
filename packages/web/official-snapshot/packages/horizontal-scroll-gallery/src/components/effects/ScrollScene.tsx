"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export type SceneProps = {
  label: string;
  compact?: boolean;
  distance: number;
};

export const sceneHeight = (compact?: boolean) => compact ? 174 : 264;

export function clampProgress(value: number) {
  return Math.max(0, Math.min(1, value));
}

// The sticky viewport stays in normal flow. A spacer sets the exact scroll range
// without intercepting wheel, touch, or keyboard input at either boundary.
export function ScrollScene({
  label, compact, distance, children, reducedContent, preserveProgress = false,
}: SceneProps & {
  children: (progress: number, reduced: boolean) => ReactNode;
  reducedContent?: ReactNode;
  /** Retain the same frame across distance edits and reduced-motion changes. */
  preserveProgress?: boolean;
}) {
  const reduced = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const saved = useRef<number | null>(null);
  const height = sceneHeight(compact);
  const range = Math.max(1, distance);
  const progress = clampProgress(top / range);
  const staticScene = reduced && !reducedContent;

  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node || !preserveProgress) return;
    if (reduced) {
      // The fallback list has its own scroll range, unrelated to the scene.
      if (saved.current !== null) node.scrollTop = 0;
      return;
    }
    if (saved.current !== null) node.scrollTop = saved.current * range;
    const value = Math.max(0, Math.min(range, node.scrollTop));
    saved.current = value / range;
    setTop(value);
  }, [range, reduced, preserveProgress]);

  function syncScroll(node: HTMLDivElement) {
    if (!preserveProgress) {
      setTop(node.scrollTop);
      return;
    }
    if (reduced) return;
    const value = Math.max(0, Math.min(range, node.scrollTop));
    saved.current = value / range;
    setTop(value);
  }

  return (
    <div className="w-[min(100%,460px)]">
      <div
        ref={viewport}
        role="region"
        aria-label={label}
        tabIndex={staticScene ? undefined : 0}
        data-scroll-scene=""
        className="relative overflow-x-hidden rounded-xl outline-offset-4 focus-visible:outline-2 [scrollbar-width:none]"
        style={{ height, overflowY: staticScene ? "hidden" : "auto" }}
        onScroll={(event) => syncScroll(event.currentTarget)}
      >
        {reduced && reducedContent ? reducedContent : (
          <>
            <div className="sticky top-0 overflow-hidden" style={{ height }}>
              {children(progress, reduced)}
            </div>
            {!reduced && <div aria-hidden style={{ height: range }} />}
          </>
        )}
      </div>
      {!reduced && (
        <div aria-hidden className="mt-3 flex items-center gap-3 text-xs text-muted">
          <div className="h-0.5 grow overflow-hidden rounded-full bg-line">
            <div className="h-full origin-left bg-current" style={{ transform: `scaleX(${progress})` }} />
          </div>
          <span>{progress === 1 ? "↑" : "↓"} {label}</span>
        </div>
      )}
    </div>
  );
}
