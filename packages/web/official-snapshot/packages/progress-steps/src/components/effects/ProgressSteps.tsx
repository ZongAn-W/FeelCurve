"use client";

import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; steps: number; lineMs: number; nodeSize: number };

export function ProgressSteps({ zh, steps, lineMs, nodeSize }: Props) {
  const reduced = useReducedMotion();
  const labels = zh ? ["地址", "配送", "支付", "确认", "完成"] : ["Address", "Ship", "Pay", "Review", "Done"];
  const hint = zh ? ["填写收货地址", "选择配送方式", "选择支付方式", "核对订单信息", "订单已提交"] : ["Enter your address", "Choose shipping", "Choose payment", "Review your order", "Order placed"];
  const [step, setStep] = useState(0);
  const last = steps - 1;
  const safe = clamp(step, 0, last);
  return (
    <div className="w-full py-2">
      <div className="grid w-full" style={{ gridTemplateColumns: `repeat(${steps}, minmax(0, 1fr))` }}>
        {Array.from({ length: steps }, (_, index) => {
          const done = index < safe;
          const current = index === safe;
          return (
            <div key={index} className="relative flex flex-col items-center gap-2">
              {index < last && (
                <div
                  aria-hidden
                  className="absolute h-0.5 overflow-hidden rounded bg-line"
                  style={{ top: nodeSize / 2 - 1, left: `calc(50% + ${nodeSize / 2 + 3}px)`, right: `calc(-50% + ${nodeSize / 2 + 3}px)` }}
                >
                  <span
                    className="block h-full w-full origin-left rounded bg-[#127461]"
                    style={{
                      transform: `scaleX(${index < safe ? 1 : 0})`,
                      transition: reduced ? "none" : `transform ${lineMs}ms linear`,
                    }}
                  />
                </div>
              )}
              <div
                aria-current={current ? "step" : undefined}
                className="relative z-10 grid shrink-0 place-items-center rounded-full border-2 text-[11px] font-semibold"
                style={{
                  width: nodeSize,
                  height: nodeSize,
                  borderColor: index <= safe ? "#127461" : "var(--color-line)",
                  backgroundColor: index <= safe ? "#127461" : "var(--color-surface)",
                  color: index <= safe ? "#fff" : "var(--color-muted)",
                  transform: `scale(${current ? 1.12 : 1})`,
                  transition: reduced ? "none" : `transform ${lineMs}ms ease, background-color ${lineMs}ms ease`,
                }}
              >
                {done ? <Icon name="check" size={Math.round(nodeSize * 0.5)} /> : <span>{index + 1}</span>}
              </div>
              <span className={`max-w-full truncate px-0.5 text-[10px] ${current ? "font-semibold text-ink" : "text-muted"}`}>
                {labels[index]}
              </span>
              <span className="sr-only">
                {done ? (zh ? "已完成" : "Completed") : current ? (zh ? "当前步骤" : "Current step") : zh ? "未开始" : "Upcoming"}
              </span>
            </div>
          );
        })}
      </div>
      <div className="my-5 text-center text-base font-semibold" aria-live="polite">{hint[safe]}</div>
      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          style={{ fontSize: 13, paddingInline: 18, background: "var(--color-surface-3)" }}
          disabled={safe === 0}
          className={`h-9 rounded-full border border-line px-4 text-xs font-medium disabled:opacity-40 ${focusRing}`}
          onClick={() => setStep((value) => clamp(value - 1, 0, last))}
        >
          {zh ? "上一步" : "Back"}
        </button>
        <span className="text-[11px] tabular-nums text-muted">{safe + 1}/{steps}</span>
        <button
          type="button"
          style={{ fontSize: 13, paddingInline: 18, background: "#127461", color: "white" }}
          disabled={safe === last}
          className={`h-9 rounded-full bg-[#127461] px-4 text-xs font-medium text-white disabled:opacity-40 ${focusRing}`}
          onClick={() => setStep((value) => clamp(value + 1, 0, last))}
        >
          {zh ? "下一步" : "Next"}
        </button>
      </div>
    </div>
  );
}
