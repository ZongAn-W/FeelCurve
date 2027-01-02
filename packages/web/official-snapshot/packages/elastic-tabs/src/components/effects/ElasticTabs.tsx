"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { SceneArt } from "./SceneArt";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; duration: number; stretch: number; gap: number };

export function ElasticTabs({ zh, duration, stretch, gap }: Props) {
  const reduced = useReducedMotion();
  const uid = useId();
  const tabs = zh ? ["概览", "作品", "动态", "收藏"] : ["Overview", "Work", "Updates", "Saved"];
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(316);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ms: 0 });
  const row = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const first = useRef(true);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const node = row.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer);
    },
    [],
  );
  useLayoutEffect(() => {
    const node = buttons.current[active];
    if (!node) return;
    const target = { left: node.offsetLeft, width: node.offsetWidth };
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
    if (first.current || reduced) {
      first.current = false;
      setIndicator({ ...target, ms: 0 });
      return;
    }
    const expandedWidth = clamp(target.width + stretch, 0, width);
    const expanded = {
      left: clamp(target.left - (expandedWidth - target.width) / 2, 0, Math.max(0, width - expandedWidth)),
      width: expandedWidth,
    };
    const split = Math.round(duration * 0.45);
    setIndicator({ ...expanded, ms: split });
    timers.current.push(
      window.setTimeout(() => setIndicator({ ...target, ms: Math.max(1, duration - split) }), split),
    );
  }, [active, stretch, duration, width, gap, reduced]);
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  };
  return (
    <div className="w-full py-3">
      <div ref={row} role="tablist" aria-label={zh ? "内容分区" : "Content sections"} className="relative flex w-full" style={{ columnGap: gap, height: 40 }}>
        {tabs.map((tab, index) => (
          <button
            key={tab}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            id={`${uid}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={active === index}
            aria-controls={`${uid}-panel-${index}`}
            tabIndex={active === index ? 0 : -1}
            style={{ fontSize: 12, fontWeight: active === index ? 600 : 400 }}
            className={`min-w-0 flex-1 rounded-lg text-xs font-medium ${active === index ? "text-ink" : "text-muted"} ${focusRing}`}
            onClick={() => setActive(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {tab}
          </button>
        ))}
        <span
          aria-hidden
          className="absolute bottom-0 h-1 rounded-sm bg-indigo-500"
          style={{
            left: indicator.left,
            width: indicator.width,
            transition: indicator.ms === 0 ? "none" : `left ${indicator.ms}ms cubic-bezier(.3,1,.4,1), width ${indicator.ms}ms cubic-bezier(.3,1,.4,1)`,
          }}
        />
      </div>
      <div
        id={`${uid}-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${active}`}
        className="mt-3 grid h-[98px] grid-cols-[1.3fr_1fr] gap-2"
      >
        {[0, 1].map((offset) => (
          <div key={active + offset} className="relative overflow-hidden rounded-[12px]">
            <SceneArt scene={active + offset} />
          </div>
        ))}
        <span className="sr-only">{tabs[active]}</span>
      </div>
    </div>
  );
}
