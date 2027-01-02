"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; steps: number; threshold: number; transition: number };

export function ScrollNumberSteps({ zh, steps, threshold, transition }: Props) {
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const SECTION = 96;
  const PANEL = 180;
  const [active, setActive] = useState(0);
  const titlesZh = ["研磨咖啡豆", "冲洗滤纸", "闷蒸", "分段注水", "倒入杯中"];
  const titlesEn = ["Grind", "Rinse", "Bloom", "Pour", "Serve"];
  const notesZh = ["取 15 克咖啡豆，磨到粗砂糖的颗粒大小。", "用热水冲洗滤纸，倒掉杯里的水。", "加入咖啡粉，注入 30 克水，等待 30 秒。", "从中心向外画圈，缓慢注水至 240 克。", "移开滤杯，轻轻摇匀咖啡。"];
  const notesEn = ["Grind 15 g of beans to the texture of coarse sugar.", "Rinse the filter with hot water and empty the cup.", "Add the grounds and 30 g of water. Wait 30 seconds.", "Pour in circles until the scale reads 240 g.", "Remove the filter and swirl the coffee gently."];
  const titles = Array.from({ length: steps }, (_, index) => zh ? titlesZh[index] : titlesEn[index]);
  const notes = Array.from({ length: steps }, (_, index) => zh ? notesZh[index] : notesEn[index]);
  const update = (node: HTMLDivElement) => {
    const max = node.scrollHeight - node.clientHeight;
    const top = node.scrollTop;
    if (max <= 0) {
      setActive(0);
      return;
    }
    if (top >= max - 0.5) {
      setActive(steps - 1);
      return;
    }
    const t = clamp(threshold, 0, 100) / 100;
    const next = clamp(Math.floor((top + SECTION * (1 - t)) / SECTION), 0, steps - 1);
    setActive((old) => (old === next ? old : next));
  };
  useEffect(() => {
    const node = scroller.current;
    if (node) update(node);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps, threshold]);
  return (
    <div className="w-full">
      <div className="flex h-[180px] w-full overflow-hidden rounded-2xl border border-line bg-surface-2">
        <div className="relative h-full w-[78px] shrink-0 overflow-hidden bg-[#bc5a35]">
          <div
            className="w-full"
            style={{
              transform: `translateY(-${active * PANEL}px)`,
              transition: reduced ? "none" : `transform ${transition}ms cubic-bezier(.2,.75,.2,1)`,
            }}
          >
            {Array.from({ length: steps }, (_, index) => (
              <div key={index} className="grid place-items-center" style={{ height: PANEL }}>
                <span
                  aria-current={active === index ? "step" : undefined}
                  className={`text-[40px] font-bold tabular-nums leading-none ${active === index ? "text-white" : "text-muted/60"}`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label={zh ? "可滚动的步骤说明区" : "Scrollable step descriptions"}
          className={`h-full min-w-0 flex-1 overflow-y-auto outline-none ${focusRing}`}
          onScroll={(event) => update(event.currentTarget)}
          onKeyDown={(event) => {
            if (event.key === "PageDown" || event.key === "PageUp") {
              event.preventDefault();
              const node = event.currentTarget;
              const delta = event.key === "PageDown" ? SECTION : -SECTION;
              node.scrollTo({ top: node.scrollTop + delta, behavior: reduced ? "auto" : "smooth" });
              update(node);
            }
          }}
        >
          {titles.map((title, index) => (
            <section
              key={title}
              aria-label={`${zh ? "步骤" : "Step"} ${index + 1}`}
              className="flex flex-col justify-center gap-1.5 border-b border-line/70 px-3.5 last:border-b-0"
              style={{ height: SECTION }}
            >
              <div className="flex items-center gap-2">
                <h3 className={`text-[15px] font-semibold transition-colors ${active === index ? "text-ink" : "text-muted"}`}>{title}</h3>
              </div>
              <p className="text-xs leading-normal text-muted">{notes[index]}</p>
            </section>
          ))}
          <div aria-hidden style={{ height: PANEL - SECTION }} />
        </div>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {zh ? `第 ${active + 1} 步，${titles[active]}` : `Step ${active + 1}, ${titles[active]}`}
      </span>
    </div>
  );
}
