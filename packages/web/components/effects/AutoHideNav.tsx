"use client";

import { useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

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
  const anchor = useRef(0);
  const [hidden, setHidden] = useState(false);
  const [focused, setFocused] = useState(false);
  const collapsed = hidden && !focused && !reduced;
  return (
    <div
      role="region"
      tabIndex={0}
      aria-label={label}
      data-scroll-scene=""
      className="demoSurface w-[min(100%,390px)] overflow-y-auto rounded-xl border border-line bg-surface text-ink outline-offset-4 focus-visible:outline-2 [scrollbar-width:thin]"
      style={{ height: compact ? 200 : 290 }}
      onScroll={({ currentTarget: el }) => {
        const top = Math.min(el.scrollTop, el.scrollHeight - el.clientHeight);
        const next = navState(anchor.current, hidden, top, threshold);
        anchor.current = next.anchor;
        setHidden(next.hidden);
      }}
    >
      <nav
        aria-label={label}
        className="sticky top-0 z-10 border-b border-line bg-surface"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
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
