"use client";

import { useEffect, useId, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = {
  zh: boolean;
  itemCount: number;
  duration: number;
  gap: number;
  compact?: boolean;
};

const QUESTIONS = [
  {
    zh: "怎么调整动效？",
    en: "How do I tune an effect?",
    zhAnswer: "拖动滑块，实时预览速度和幅度的变化。",
    enAnswer: "Drag a slider to preview changes in speed or distance.",
    path: "M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6m10 4v6",
  },
  {
    zh: "能减少动画吗？",
    en: "Can I reduce motion?",
    zhAnswer: "在系统里开启减少动态效果，预览就会跳过过渡动画。",
    enAnswer: "Turn on Reduce Motion in your system settings to skip transitions.",
    path: "M3 12h4l3-8 4 16 3-8h4",
  },
  {
    zh: "能换成自己的内容吗？",
    en: "Can I use my content?",
    zhAnswer: "可以。把示例里的文字、颜色和数据换成你自己的就行。",
    enAnswer: "Yes. Replace the sample text, colors, and data with your own.",
    path: "M4 20l1-5L17 3l4 4L9 19ZM14 6l4 4",
  },
  {
    zh: "支持哪些框架？",
    en: "Which frameworks?",
    zhAnswer: "可选 React、Vue、GSAP 或原生 JavaScript。",
    enAnswer: "Choose React, Vue, GSAP, or vanilla JavaScript.",
    path: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  },
  {
    zh: "怎么复制提示词？",
    en: "How do I copy a prompt?",
    zhAnswer: "选好语言和框架，再点「复制提示词」。",
    enAnswer: "Pick a language and framework, then select Copy prompt.",
    path: "M9 9h11v12H9zM5 16H3V3h11v2",
  },
];

export function Accordion({ zh, itemCount, duration, gap, compact = false }: Props) {
  const reduced = useReducedMotion();
  const uid = useId();
  const count = clamp(Math.round(itemCount), 1, QUESTIONS.length);
  const safeGap = Math.max(0, Math.round(gap));
  const ms = Math.max(0, Math.round(duration));
  const [open, setOpen] = useState(0);

  useEffect(() => {
    setOpen((value) => (value < count ? value : count - 1));
  }, [count]);

  const available = compact ? 196 : 308;
  const answerBudget = compact ? 55 : 66;
  const headerCap = compact ? 42 : 48;
  const headerFloor = compact ? 16 : 28;
  const headerHeight = clamp(
    Math.floor((available - (count - 1) * safeGap - answerBudget) / count),
    headerFloor,
    headerCap,
  );
  const tiny = headerHeight < 24;
  const dense = compact || headerHeight <= 30;

  return (
    <div className="w-full" style={{ display: "grid", gap: safeGap }}>
      {QUESTIONS.slice(0, count).map((item, index) => {
        const expanded = open === index;
        const triggerId = `${uid}-trigger-${index}`;
        const panelId = `${uid}-panel-${index}`;
        return (
          <div
            key={item.en}
            data-accordion-item={index}
            className="group rounded-[14px]"
            style={{
              backgroundColor: expanded ? "#ffda94" : "color-mix(in srgb, var(--color-ink) 6%, transparent)",
              color: expanded ? "#352512" : "var(--color-ink)",
              transition: reduced ? "none" : `background-color ${ms}ms ease, color ${ms}ms ease`,
            }}
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              className={`flex w-full items-center gap-2 rounded-[14px] text-left ${focusRing}`}
              style={{
                height: headerHeight,
                paddingInline: compact ? 12 : 14,
                fontWeight: 600,
                fontSize: tiny ? 11 : dense ? 12 : 14,
              }}
              onClick={() => setOpen((value) => (value === index ? -1 : index))}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"
                className="shrink-0 opacity-75 group-hover:opacity-100" aria-hidden>
                <path d={item.path} />
              </svg>
              <span className="min-w-0 flex-1 truncate">{item[zh ? "zh" : "en"]}</span>
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none"
                stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
                style={{
                  transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                  transition: reduced ? "none" : `transform ${ms}ms cubic-bezier(.2,.8,.2,1)`,
                }}>
                <path d="m4 6 4 4 4-4" />
              </svg>
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!expanded}
              style={{
                display: "grid",
                gridTemplateRows: expanded ? "1fr" : "0fr",
                opacity: expanded ? 1 : 0,
                transition: reduced
                  ? "none"
                  : `grid-template-rows ${ms}ms cubic-bezier(.22,1,.36,1), opacity ${Math.max(0, ms - 60)}ms ease`,
              }}
            >
              <div className="min-h-0 overflow-hidden">
                <p
                  className="text-pretty leading-[1.5] opacity-85"
                  style={{ padding: compact ? "0 12px 12px" : "0 14px 14px", fontSize: compact ? 12 : 13 }}
                >
                  {item[zh ? "zhAnswer" : "enAnswer"]}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
