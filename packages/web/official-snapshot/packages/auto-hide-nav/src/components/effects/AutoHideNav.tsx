"use client";

import { controlSurface, controlWell } from "./control-surfaces";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function navState(anchor: number, hidden: boolean, top: number, threshold: number) {
  if (top <= 0) return { anchor: 0, hidden: false };
  const next = hidden ? Math.max(anchor, top) : Math.min(anchor, top);
  if (Math.abs(top - next) >= threshold) return { anchor: top, hidden: !hidden };
  return { anchor: next, hidden };
}

export function AutoHideNav({
  label, navigation, children, threshold, hideMs, showMs, compact,
}: {
  label: string;
  navigation: ReactNode;
  children: ReactNode;
  threshold: number;
  hideMs: number;
  showMs: number;
  compact?: boolean;
}) {
  const reduced = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const state = useRef({ anchor: 0, hidden: false });
  const [hidden, setHidden] = useState(false);
  const [focused, setFocused] = useState(false);
  const collapsed = hidden && !focused && !reduced;

  // Ignore movement while pinned. After blur or a preference change,
  // require a fresh threshold of travel before hiding the bar again.
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const top = Math.max(0, Math.min(node.scrollTop, node.scrollHeight - node.clientHeight));
    state.current = { anchor: top, hidden: false };
    setHidden(false);
  }, [focused, reduced, threshold]);
  return (
    <div
      ref={viewport}
      role="region"
      tabIndex={0}
      aria-label={label}
      data-scroll-scene=""
      className="demoSurface w-[min(100%,390px)] overflow-y-auto rounded-2xl text-ink outline-offset-4 focus-visible:outline-2 [scrollbar-width:thin]"
      style={{ ...controlSurface, height: compact ? 200 : 290 }}
      onScroll={({ currentTarget: el }) => {
        if (focused || reduced) return;
        const top = Math.min(el.scrollTop, el.scrollHeight - el.clientHeight);
        const previous = state.current;
        const next = navState(previous.anchor, previous.hidden, top, threshold);
        state.current = next;
        if (next.hidden !== previous.hidden) setHidden(next.hidden);
      }}
    >
      <nav
        aria-label={label}
        className="sticky top-0 z-10"
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        style={{
          background: controlWell,
          transform: collapsed ? "translateY(-100%)" : "none",
          transition: reduced || focused ? "none" : `transform ${collapsed ? hideMs : showMs}ms ease-out`,
        }}
      >
        {navigation}
      </nav>
      {children}
    </div>
  );
}
