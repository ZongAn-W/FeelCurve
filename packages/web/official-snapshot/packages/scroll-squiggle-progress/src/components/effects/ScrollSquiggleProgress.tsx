"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; amplitude: number; wavelength: number; stroke: number };
type Point = { x: number; y: number };

export function ScrollSquiggleProgress({ zh, amplitude, wavelength, stroke }: Props) {
  const reduced = useReducedMotion();
  const gradientId = useId().replace(/:/g, "");
  const stage = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const maxScroll = useRef(1);
  const [width, setWidth] = useState(300);
  const [progress, setProgress] = useState(0);
  const amp = clamp(amplitude, 2, 20);
  const wave = Math.max(12, wavelength);
  const thick = clamp(stroke, 1, 8);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setWidth(Math.max(120, node.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const { path, total, points: wavePoints, cumulative } = useMemo(() => {
    const startX = thick + 1;
    const endX = Math.max(startX + 12, width - startX);
    const sampleStep = 2;
    const list: Point[] = [];
    const centerY = 35;
    const half = amp / 2;
    for (let x = startX; x < endX; x += sampleStep) {
      const y = centerY + half * Math.sin(((x - startX) / wave) * Math.PI * 2);
      list.push({ x, y });
    }
    const lastY = centerY + half * Math.sin(((endX - startX) / wave) * Math.PI * 2);
    list.push({ x: endX, y: lastY });
    const lengths = [0];
    let sum = 0;
    for (let index = 1; index < list.length; index += 1) {
      const prev = list[index - 1];
      const point = list[index];
      sum += Math.hypot(point.x - prev.x, point.y - prev.y);
      lengths.push(sum);
    }
    const d = list
      .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      .join(" ");
    return { path: d, total: Math.max(1, sum), points: list, cumulative: lengths };
  }, [width, amp, wave, thick]);
  const maxReveal = reduced ? 1 : clamp(progress, 0, 1);
  const target = total * maxReveal;
  const dot = useMemo(() => {
    if (target <= 0) return wavePoints[0];
    if (target >= total) return wavePoints[wavePoints.length - 1];
    for (let index = 1; index < wavePoints.length; index += 1) {
      if (cumulative[index] >= target) {
        const prev = wavePoints[index - 1];
        const point = wavePoints[index];
        const before = cumulative[index - 1];
        const segment = cumulative[index] - before;
        const ratio = segment > 0 ? (target - before) / segment : 0;
        return { x: prev.x + (point.x - prev.x) * ratio, y: prev.y + (point.y - prev.y) * ratio };
      }
    }
    return wavePoints[wavePoints.length - 1];
  }, [target, total, wavePoints, cumulative]);
  const lines = zh
    ? ["离开港口", "沿着防波堤", "追上海风", "灯塔亮了", "穿过薄雾", "远处的岛", "潮汐", "回到岸边"]
    : ["Leaving port", "The breakwater", "Sea breeze", "Lighthouse", "Through the mist", "Distant islands", "Tides", "Back on shore"];
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const node = event.currentTarget;
    maxScroll.current = Math.max(1, node.scrollHeight - node.clientHeight);
    setProgress(clamp(node.scrollTop / maxScroll.current, 0, 1));
  };
  return (
    <div className="w-full">
      <div className="flex h-[180px] w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface-2">
        <div ref={stage} className="relative h-[70px] w-full shrink-0 bg-[#053b46]">
          <svg
            aria-hidden
            viewBox={`0 0 ${Math.max(120, width)} 70`}
            className="block h-[70px] w-full overflow-hidden"
            preserveAspectRatio="xMinYMid meet"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#51daca" />
                <stop offset="55%" stopColor="#93eac6" />
                <stop offset="100%" stopColor="#ffe6a2" />
              </linearGradient>
            </defs>
            <path
              d={path}
              fill="none"
              stroke="currentColor"
              className="text-white/30"
              strokeWidth={thick}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.55}
            />
            <path
              d={path}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={thick}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={`${total} ${total}`}
              strokeDashoffset={total * (1 - maxReveal)}
            />
            <circle cx={dot.x} cy={dot.y} r={thick} fill="#ffffff" stroke="#51daca" strokeWidth={2} />
          </svg>
        </div>
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label={zh ? "可滚动的波浪路径面板" : "Scrollable squiggle path panel"}
          className={`min-h-0 flex-1 overflow-y-auto px-4 py-1 outline-none ${focusRing}`}
          onScroll={onScroll}
        >
          <div className="text-sm font-medium">
            {lines.map((line, index) => (
              <p className="flex h-[34px] items-center gap-3 border-b border-line last:border-0" key={line}>
                <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="sr-only">
        <span>{zh ? "在面板内滚动，波浪线按路径长度逐步露出" : "Scroll inside the panel. The wave reveals by path length"}</span>
        <span role="status" aria-live="polite" className="shrink-0 tabular-nums">
          {Math.round(maxReveal * 100)}%
        </span>
      </div>
    </div>
  );
}
