"use client";

import { controlSurface } from "./control-surfaces";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; itemCount: number; width: number; duration: number };

export function AdaptiveDropdown({ zh, itemCount, width, duration }: Props) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState(0);
  const [stageWidth, setStageWidth] = useState(316);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setStageWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    setActive((value) => Math.min(value, itemCount - 1));
  }, [itemCount]);
  useEffect(() => {
    const node = triggers.current[active];
    if (!node) return;
    const panelWidth = Math.min(width, stageWidth);
    const raw = node.offsetLeft + node.offsetWidth / 2 - panelWidth / 2;
    setLeft(clamp(raw, 0, Math.max(0, stageWidth - panelWidth)));
  }, [active, width, stageWidth, itemCount]);
  const groups = zh
    ? [["动效库", "参数预设", "代码示例", "模板"], ["个人", "团队", "企业", "教育"], ["使用指南", "设计案例", "更新日志", "社区"], ["团队介绍", "联系我们", "加入我们", "动态"], ["主题", "插件", "快捷键", "设置"], ["常见问题", "反馈", "服务状态", "支持"]]
    : [["Effects", "Presets", "Code samples", "Templates"], ["Personal", "Teams", "Business", "Education"], ["Guides", "Case studies", "Updates", "Community"], ["Our team", "Contact", "Careers", "News"], ["Themes", "Plugins", "Shortcuts", "Settings"], ["FAQs", "Feedback", "Status", "Support"]];
  const nav = zh ? ["产品", "方案", "资源", "关于", "更多", "帮助"] : ["Tools", "Plans", "Docs", "About", "More", "Help"];
  const panelWidth = Math.min(width, stageWidth);
  const ms = reduced ? 0 : duration;
  return (
    <div ref={stage} className="relative h-[180px] w-full">
      <div className="flex w-full gap-1 rounded-full p-1" style={controlSurface}>
        {nav.slice(0, itemCount).map((item, index) => (
          <button
            key={item}
            ref={(node) => {
              triggers.current[index] = node;
            }}
            type="button"
            aria-expanded={open && active === index}
            className={`h-9 min-w-0 flex-1 truncate rounded-lg px-2 text-xs font-medium ${active === index ? "bg-surface" : ""} ${focusRing}`}
            style={{
              borderRadius: 20, fontSize: itemCount > 4 ? 12 : 14, fontWeight: 600,
              background: open && active === index ? "var(--color-ink)" : "transparent",
              color: open && active === index ? "var(--color-surface)" : "var(--color-muted)",
            }}
            onClick={() => {
              if (active === index) setOpen((value) => !value);
              else {
                setActive(index);
                setOpen(true);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                const next = clamp(index + (event.key === "ArrowRight" ? 1 : -1), 0, itemCount - 1);
                setActive(next);
                triggers.current[next]?.focus();
              }
              if (event.key === "Escape") {
                setOpen(false);
                triggers.current[index]?.focus();
              }
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (active === index) setOpen((value) => !value);
                else {
                  setActive(index);
                  setOpen(true);
                }
              }
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div
        role="menu"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            triggers.current[active]?.focus();
          }
        }}
        aria-hidden={!open}
        className="absolute top-[50px] z-10 rounded-[14px] p-1.5"
        style={{
          left,
          ...controlSurface,
          width: panelWidth,
          opacity: open ? 1 : 0,
          transform: `translateY(${open ? 0 : -6}px)`,
          pointerEvents: open ? "auto" : "none",
          transition: `left ${ms}ms ease, width ${ms}ms ease, opacity ${ms}ms ease, transform ${ms}ms ease`,
        }}
      >
        {Array.from({ length: Math.min(4, itemCount) }, (_, index) => (
          <button
            key={index}
            type="button"
            role="menuitem"
            tabIndex={open ? 0 : -1}
            className={`group flex w-full items-center gap-2 rounded-[8px] text-left hover:bg-surface-3! ${focusRing}`}
            style={{ height: itemCount > 3 ? 29 : 37, fontSize: 13, paddingInline: 10 }}
            onClick={() => setOpen(false)}
          >
            <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden fill={["#9e8afb","#31b096","#fb8759","#7da5ff"][index]}>
              <path d={["M10 0 20 10 10 20 0 10Z","M0 10a10 10 0 1 0 20 0 10 10 0 1 0-20 0","M10 1 20 18H0Z","M2 2h16v16H2Z"][index]} />
            </svg>
            {groups[active]?.[index]}
            <span aria-hidden className="ml-auto text-muted group-hover:text-ink">↗</span>
          </button>
        ))}
      </div>
    </div>
  );
}
