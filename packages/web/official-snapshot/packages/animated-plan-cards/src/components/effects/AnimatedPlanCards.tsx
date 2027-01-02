"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; cards: number; expandMs: number; lift: number };

const PLANS_ZH = [
  { name: "轻量", price: "免费", benefits: ["1 个项目", "基础动效", "社区支持"] },
  { name: "标准", price: "¥18", benefits: ["5 个项目", "全部动效", "邮件支持"] },
  { name: "团队", price: "¥48", benefits: ["20 个项目", "共享空间", "优先支持"] },
  { name: "旗舰", price: "¥98", benefits: ["无限项目", "定制组件", "专属顾问"] },
];

const PLANS_EN = [
  { name: "Lite", price: "Free", benefits: ["1 project", "Core effects", "Community"] },
  { name: "Plus", price: "$2", benefits: ["5 projects", "All effects", "Email help"] },
  { name: "Team", price: "$6", benefits: ["20 projects", "Shared files", "Fast help"] },
  { name: "Scale", price: "$12", benefits: ["Unlimited", "Custom UI", "Dedicated"] },
];

export function AnimatedPlanCards({ zh, cards, expandMs, lift }: Props) {
  const reduced = useReducedMotion();
  const count = Math.round(clamp(cards, 2, 4));
  const plans = (zh ? PLANS_ZH : PLANS_EN).slice(0, count);
  const [selected, setSelected] = useState(1 < count ? 1 : 0);
  const active = clamp(selected, 0, count - 1);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const duration = clamp(expandMs, 0, 2000);
  const liftPx = clamp(lift, 0, 24);
  useEffect(() => {
    setSelected((current) => Math.min(current, count - 1));
  }, [count]);
  const moveFocus = (index: number) => {
    setSelected(index);
    refs.current[index]?.focus();
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % count;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setSelected(index);
      return;
    } else return;
    event.preventDefault();
    moveFocus(next);
  };
  const motion = reduced
    ? "none"
    : `flex-grow ${duration}ms ease, height ${duration}ms cubic-bezier(.2,.75,.2,1), transform ${duration}ms cubic-bezier(.2,.75,.2,1), background-color ${duration}ms ease, border-color ${duration}ms ease, box-shadow ${duration}ms ease, color ${duration}ms ease`;
  return (
    <div className="w-full py-1">
      <div
        role="radiogroup"
        aria-label={zh ? "选择套餐" : "Choose a plan"}
        className="relative h-[170px] w-full"
      >
        <div
          className="flex w-full items-start gap-1.5"
          style={{ paddingTop: Math.max(10, liftPx + 4) }}
        >
          {plans.map((plan, index) => {
            const isActive = active === index;
            return (
              <button
                key={plan.name}
                ref={(node) => {
                  refs.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={isActive}
                aria-label={`${plan.name}, ${plan.price}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setSelected(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`flex min-w-0 flex-1 flex-col items-center overflow-hidden rounded-[14px] border px-0.5 pt-2 pb-1.5 text-center outline-none ${focusRing} ${
                  isActive
                    ? "border-indigo-500 bg-indigo-500/[0.08] text-ink shadow-sm"
                    : "border-line bg-surface text-muted hover:border-indigo-300 hover:bg-surface-2"
                }`}
                style={{
                  height: isActive ? 154 : 112,
                  padding: "12px 2px",
                  background: isActive ? "#bdb5ff" : "var(--color-surface)",
                  color: isActive ? "#281958" : "var(--color-muted)",
                  border: isActive ? "1px solid #9181f2" : "1px solid var(--color-line)",
                  flexGrow: isActive ? 1.55 : 1,
                  transform: isActive && !reduced ? `translateY(-${liftPx}px)` : "none",
                  transition: motion,
                  willChange: "transform, height",
                }}
              >
                <span
                  aria-hidden
                  className={`grid size-3.5 shrink-0 place-items-center rounded-full transition-opacity ${
                    isActive ? "bg-[#392770] text-white opacity-100" : "opacity-0"
                  }`}
                >
                  <Icon name="check" size={10} />
                </span>
                <span className={`mt-1.5 w-full shrink-0 truncate text-xs font-semibold leading-tight`}>
                  {plan.name}
                </span>
                <span className={`mt-1 shrink-0 text-base font-bold leading-none tabular-nums`}>
                  {plan.price}
                </span>
                <span
                  aria-hidden={!isActive}
                  className={`mt-2 flex w-full shrink-0 flex-col items-center gap-1 text-[10.5px] leading-[1.3] transition-opacity ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                  style={{ transition: reduced ? "none" : `opacity ${duration}ms ease` }}
                >
                  {plan.benefits.map((benefit) => (
                    <span key={benefit} className="whitespace-nowrap">
                      {benefit}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
