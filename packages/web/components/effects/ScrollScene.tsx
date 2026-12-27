"use client";

import { useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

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
  label, compact, distance, children, reducedContent,
}: SceneProps & {
  children: (progress: number, reduced: boolean) => ReactNode;
  reducedContent?: ReactNode;
}) {
  const reduced = useReducedMotion();
  const [top, setTop] = useState(0);
  const height = sceneHeight(compact);
  const range = Math.max(1, distance);
  const progress = clampProgress(top / range);
  const staticScene = reduced && !reducedContent;

  return (
    <div className="w-[min(100%,460px)]">
      <div
        role="region"
        aria-label={label}
        tabIndex={staticScene ? undefined : 0}
        data-scroll-scene=""
        className="relative overflow-x-hidden rounded-xl outline-offset-4 focus-visible:outline-2 [scrollbar-width:none]"
        style={{ height, overflowY: staticScene ? "hidden" : "auto" }}
        onScroll={(event) => setTop(event.currentTarget.scrollTop)}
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
