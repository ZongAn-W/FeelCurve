"use client";

import { useEffect, useRef, useState } from "react";
import { SceneArt } from "./SceneArt";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; panels: number; maxGap: number; fold: number };

export function ScrollCurtainReveal({ zh, panels, maxGap, fold }: Props) {
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const maxScroll = useRef(1);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const measure = () => {
      maxScroll.current = Math.max(1, node.scrollHeight - node.clientHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, []);
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const node = event.currentTarget;
    maxScroll.current = Math.max(1, node.scrollHeight - node.clientHeight);
    setProgress(clamp(node.scrollTop / maxScroll.current, 0, 1));
  };
  const p = reduced ? 1 : clamp(progress, 0, 1);
  const tail = clamp((p - 0.8) / 0.2, 0, 1);
  const finalAssist = tail * tail * (3 - 2 * tail);
  const gap = clamp(maxGap * p + (100 - maxGap) * finalAssist, 0, 100);
  const leftCount = Math.floor(panels / 2);
  const rightCount = panels - leftCount;
  const tilt = fold * p;
  const canFocusTitle = gap >= 50;
  return (
    <div className="w-full">
      <div className="relative h-[190px] w-full overflow-hidden rounded-2xl border border-line bg-[#151229]">
        <SceneArt scene={4} />
        {!reduced && (
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 flex w-1/2"
              style={{
                transform: `translateX(-${gap}%)`,
                perspective: 800,
                willChange: "transform",
              }}
            >
              {Array.from({ length: leftCount }, (_, index) => (
                <div
                  key={index}
                  className="h-full flex-1 border-r border-black/25"
                  style={{
                    marginRight: -1,
                    background: "linear-gradient(180deg, #26031722, transparent 35%, #31041788), repeating-linear-gradient(93deg, #5e071e, #b91c41 11px, #d73351 15px, #740a26 23px, #42071d 32px)",
                    transform: `rotateY(${-tilt}deg)`,
                    transformOrigin: index % 2 === 0 ? "left center" : "right center",
                    backfaceVisibility: "hidden",
                    boxShadow: "inset -12px 0 22px rgba(0,0,0,.25)",
                  }}
                />
              ))}
            </div>
            <div
              className="absolute inset-y-0 right-0 flex w-1/2"
              style={{
                transform: `translateX(${gap}%)`,
                perspective: 800,
                willChange: "transform",
              }}
            >
              {Array.from({ length: rightCount }, (_, index) => (
                <div
                  key={index}
                  className="h-full flex-1 border-l border-black/25"
                  style={{
                    marginLeft: -1,
                    background: "linear-gradient(180deg, #26031722, transparent 35%, #31041788), repeating-linear-gradient(93deg, #5e071e, #b91c41 11px, #d73351 15px, #740a26 23px, #42071d 32px)",
                    transform: `rotateY(${tilt}deg)`,
                    transformOrigin: index % 2 === 0 ? "right center" : "left center",
                    backfaceVisibility: "hidden",
                    boxShadow: "inset 12px 0 22px rgba(0,0,0,.25)",
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label={zh ? "向下滚动揭开帷幕" : "Scroll down to part the curtains"}
          className={`absolute inset-0 z-20 overflow-y-auto rounded-2xl outline-none ${focusRing}`}
          onScroll={onScroll}
        >
          <div className="h-[380px]">
            <p className="sr-only">
              {zh ? "滚动面板打开幕帘，滚回顶部合拢。" : "Scroll the panel to open the curtains. Scroll back to close them."}
            </p>
          </div>
        </div>
        <span
          tabIndex={canFocusTitle ? 0 : -1}
          aria-hidden={!canFocusTitle}
          className={`absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-lg font-semibold text-white ${focusRing}`}
          style={{ opacity: clamp((gap - 42) / 15, 0, 1) }}
        >
          {zh ? "日落时分" : "At sunset"}
        </span>
        {p < .45 && (
          <span className="pointer-events-none absolute inset-x-0 bottom-5 z-30 text-center text-sm font-medium text-white drop-shadow">
            {zh ? "向下滚动揭幕" : "Scroll to reveal"} ↓
          </span>
        )}
      </div>
    </div>
  );
}
