"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, useRaf } from "./motion-kit";

type Props = { zh: boolean; maxSkew: number; damping: number; items: number };

export function ScrollVelocitySkew({ zh, maxSkew, damping, items }: Props) {
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const velocity = useRef(0);
  const lastTop = useRef(0);
  const lastTime = useRef(0);
  const maxScroll = useRef(1);
  const [skew, setSkew] = useState(0);
  const [running, setRunning] = useState(false);
  const titlesZh = ["弹簧回弹", "阻尼衰减", "路径描边", "遮罩揭示", "焦点管理", "惯性滚动", "速度倾斜", "平滑恢复"];
  const titlesEn = ["Spring return", "Damped settle", "Path drawing", "Mask reveal", "Focus handling", "Momentum scroll", "Velocity tilt", "Smooth settle"];
  const rows = Array.from({ length: items }, (_, index) => zh ? titlesZh[index] : titlesEn[index]);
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
  }, [items]);
  useRaf(running, (_, now) => {
    if (lastTime.current === 0) lastTime.current = now;
    const dt = Math.min(48, Math.max(4, now - lastTime.current));
    lastTime.current = now;
    const next = velocity.current * Math.pow(1 - clamp(damping, 0.02, 0.6), dt / 16.67);
    velocity.current = Math.abs(next) < 0.001 ? 0 : next;
    const angle = velocity.current * maxSkew;
    setSkew(angle);
    if (Math.abs(velocity.current) < 0.001) {
      velocity.current = 0;
      setSkew(0);
      setRunning(false);
      lastTime.current = 0;
    }
  });
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const node = event.currentTarget;
    const top = node.scrollTop;
    if (reduced) {
      lastTop.current = top;
      setSkew(0);
      return;
    }
    maxScroll.current = Math.max(1, node.scrollHeight - node.clientHeight);
    const boundary = top <= 0.5 || top >= maxScroll.current - 0.5;
    if (boundary) {
      velocity.current = 0;
      lastTop.current = top;
      setSkew(0);
      setRunning(false);
      return;
    }
    const delta = top - lastTop.current;
    lastTop.current = top;
    const instant = clamp(delta / 26, -1, 1);
    velocity.current = clamp(velocity.current * 0.35 + instant * 0.65, -1, 1);
    setSkew(velocity.current * maxSkew);
    lastTime.current = 0;
    setRunning(true);
  };
  return (
    <div className="w-full">
      <div className="h-[170px] w-full overflow-hidden rounded-xl">
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label={zh ? "可滚动的速度倾斜列表" : "Scrollable velocity tilt list"}
          className={`h-full w-full overflow-y-auto px-2 outline-none ${focusRing}`}
          onScroll={onScroll}
        >
          <div className="flex flex-col gap-1.5">
            {rows.map((title, index) => {
              const horizontal = skew * (index % 2 === 0 ? 0.55 : -0.45);
              return (
                <div
                  key={title}
                  className="flex h-[52px] shrink-0 items-center justify-between rounded-[10px] px-4 text-[#212128]"
                  style={{
                    transform: reduced ? "none" : `skewX(${skew}deg) translateX(${horizontal}px)`,
                    background: ["#fcab84", "#b4c6ff", "#e7e2cc", "#97dbbe"][index % 4],
                    transformOrigin: "center",
                    willChange: "transform",
                  }}
                >
                  <span className="flex items-center gap-3 text-lg font-semibold">
                    <span className="font-mono text-xs tabular-nums opacity-70">{String(index + 1).padStart(2, "0")}</span>
                    {title}
                  </span>
                  <span aria-hidden className="text-xl">↗</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
        <span>{zh ? "快速滚动" : "Scroll quickly"}</span>
        <span className="tabular-nums">{skew.toFixed(1)}°</span>
      </div>
    </div>
  );
}
