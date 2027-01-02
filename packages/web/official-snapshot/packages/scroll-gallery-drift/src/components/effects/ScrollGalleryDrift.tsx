"use client";

import { useEffect, useRef, useState } from "react";
import { SceneArt } from "./SceneArt";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; drift: number; gap: number; cards: number };

export function ScrollGalleryDrift({ zh, drift, gap, cards }: Props) {
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const maxScroll = useRef(1);
  const [width, setWidth] = useState(316);
  const [progress, setProgress] = useState(0);
  const titlesZh = ["拱门", "黄昏", "雪峰", "松林", "海岸", "沙丘", "旧城"];
  const titlesEn = ["Arches", "Dusk", "Peaks", "Pines", "Coast", "Dunes", "Old town"];
  const labels = Array.from({ length: cards }, (_, index) => zh ? titlesZh[index] : titlesEn[index]);
  const cardWidth = 110;
  const trackWidth = cards * cardWidth + Math.max(0, cards - 1) * gap;
  const travelMax = Math.max(0, trackWidth - width) * (clamp(drift, 0, 100) / 100);
  const travel = reduced ? 0 : progress * travelMax;
  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const measure = () => {
      setWidth(node.clientWidth);
      maxScroll.current = Math.max(1, node.scrollHeight - node.clientHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [cards]);
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const node = event.currentTarget;
    maxScroll.current = Math.max(1, node.scrollHeight - node.clientHeight);
    setProgress(clamp(node.scrollTop / maxScroll.current, 0, 1));
  };
  const fullyVisible = (index: number) => {
    const start = index * (cardWidth + gap) - travel;
    return start >= -.5 && start + cardWidth <= width + .5;
  };
  const revealFocus = (index: number) => {
    const node = scroller.current;
    if (!node || reduced || travelMax <= 0) return;
    const left = index * (cardWidth + gap);
    const target = clamp(travel, left + cardWidth - width, left);
    node.scrollTop = clamp(target / travelMax, 0, 1) * maxScroll.current;
  };
  return (
    <div className="relative w-full">
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={zh ? "纵向滚动画廊" : "Scroll vertically through the gallery"}
        className={`h-[186px] overflow-y-auto rounded-xl [scrollbar-width:none] ${focusRing}`}
        onScroll={onScroll}
      >
        <div style={{ height: 186 + trackWidth - width }}>
          <div className="sticky top-0 overflow-clip" style={{ maskImage: "linear-gradient(to right,transparent,#000 10px,#000 calc(100% - 10px),transparent)" }}>
            <div className="flex" style={{ width: trackWidth, gap, transform: `translateX(${-travel}px)` }}>
              {labels.map((label, index) => (
                <div
                  key={label}
                  tabIndex={fullyVisible(index) ? 0 : -1}
                  onFocus={() => revealFocus(index)}
                  className="relative h-[152px] shrink-0 overflow-hidden rounded-[14px] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                  style={{ width: cardWidth }}
                >
                  <SceneArt scene={[3,4,2,5,0,1,3][index]} />
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 px-3 pb-3 pt-8 text-sm font-semibold text-white">{label}</span>
                </div>
              ))}
            </div>
            <div className="mx-3 mt-3 flex items-center justify-between text-xs text-muted">
              <span>{zh ? "向下滚动" : "Scroll down"} ↓</span>
              <span className="tabular-nums">{Math.round(progress * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
