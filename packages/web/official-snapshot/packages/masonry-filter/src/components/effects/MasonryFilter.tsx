"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; items: number; duration: number; gap: number };
type Category = "all" | "ui" | "motion" | "brand";

export function MasonryFilter({ zh, items, duration, gap }: Props) {
  const reduced = useReducedMotion();
  const tabs: { id: Category; zh: string; en: string }[] = [
    { id: "all", zh: "全部", en: "All" },
    { id: "ui", zh: "界面", en: "UI" },
    { id: "motion", zh: "动效", en: "Motion" },
    { id: "brand", zh: "品牌", en: "Brand" },
  ];
  const [category, setCategory] = useState<Category>("all");
  const [width, setWidth] = useState(316);
  const box = useRef<HTMLDivElement>(null);
  const positions = useRef<Record<number, { x: number; y: number }>>({});
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const cards = Array.from({ length: items }, (_, id) => ({
    id,
    category: (["ui", "motion", "brand"] as const)[id % 3],
    title: zh ? `项目 ${String(id + 1).padStart(2, "0")}` : `Project ${String(id + 1).padStart(2, "0")}`,
    ink: ["#432b70", "#123d4e", "#ec553c", "#312467"][id % 4],
  }));
  const visible = cards.filter((card) => category === "all" || card.category === category);
  const columns = items > 9 ? 4 : 3;
  const cardWidth = (width - (columns - 1) * gap) / columns;
  const unit = (140 - 2 * gap) / 3;
  const bottoms = Array<number>(columns).fill(0);
  const layout = visible.map((_, rank) => {
    const col = rank % columns;
    const row = Math.floor(rank / columns);
    const height = unit + (row === 2 ? 0 : (col % 2 === row ? 8 : -8));
    const tile = { x: col * (cardWidth + gap), y: bottoms[col], height };
    bottoms[col] += height + gap;
    return tile;
  });
  const height = Math.max(...bottoms) - gap;
  const nextPositions: Record<number, { x: number; y: number }> = {};
  const rendered = cards.map((card) => {
    const rank = visible.findIndex((item) => item.id === card.id);
    const matching = rank >= 0;
    const target = layout[rank] ?? positions.current[card.id] ?? { x: 0, y: 0 };
    if (matching) nextPositions[card.id] = target;
    return { card, matching, target, tileHeight: layout[rank]?.height ?? unit };
  });
  useEffect(() => {
    positions.current = nextPositions;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, items, width, gap]);
  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between gap-1" role="group" aria-label={zh ? "卡片分类筛选" : "Filter cards by category"}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={category === tab.id}
            className={`h-8 rounded-full px-2.5 text-[11px] font-medium ${category === tab.id ? "bg-indigo-500 text-white" : "border border-line text-muted"} ${focusRing}`}
            style={{ paddingInline: 10, fontSize: 12, color: category === tab.id ? "var(--color-surface)" : "var(--color-muted)", background: category === tab.id ? "var(--color-ink)" : "transparent" }}
            onClick={() => setCategory(tab.id)}
          >
            {zh ? tab.zh : tab.en}
          </button>
        ))}
      </div>
      <div
        ref={box}
        className="relative w-full"
        style={{ height, transition: reduced ? "none" : `height ${duration}ms ease` }}
      >
        {rendered.map(({ card, matching, target, tileHeight }) => (
          <div
            key={card.id}
            aria-hidden={!matching}
            className="absolute left-0 top-0 flex flex-col justify-between overflow-hidden rounded-[9px]"
            style={{
              width: cardWidth,
              height: tileHeight,
              background: ["#cdb5ff","#8ae1d1","#ffd478","#ff958a"][card.id % 4],
              transform: `translate3d(${target.x}px, ${target.y}px, 0) scale(${matching ? 1 : 0.82})`,
              opacity: matching ? 1 : 0,
              pointerEvents: matching ? "auto" : "none",
              transition: reduced ? "none" : `transform ${duration}ms cubic-bezier(.2,.8,.2,1), height ${duration}ms ease, opacity ${duration}ms ease`,
              color: card.ink,
            }}
          >
            <span className="sr-only">{card.title}</span>
            <svg aria-hidden viewBox="0 0 80 50" className="size-full" fill="currentColor">
              {card.category === "motion" ? (
                Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={17 + i * 9} cy="25" rx="8" ry={10 + i * 2} fill="none" stroke="currentColor" strokeWidth="2"/>)
              ) : card.category === "ui" ? (
                <path d="M19 5h19v19H19zM42 5h19v19H42zM19 28h42v17H19z" transform={`rotate(${card.id * 15} 40 25)`} />
              ) : (
                Array.from({length: 6},(_, i) => <ellipse key={i} cx="40" cy="25" rx="7" ry="24" transform={`rotate(${i * 30} 40 25)`}/>)
              )}
            </svg>
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {zh ? `显示 ${visible.length} / ${cards.length} 张卡片` : `Showing ${visible.length} of ${cards.length} cards`}
      </p>
    </div>
  );
}
