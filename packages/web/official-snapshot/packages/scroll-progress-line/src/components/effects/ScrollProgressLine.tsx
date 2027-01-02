"use client";

import { useEffect, useRef, useState } from "react";
import { SceneArt } from "./SceneArt";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, useRaf } from "./motion-kit";

type Props = { zh: boolean; height: number; smooth: number; glow: number };

export function ScrollProgressLine({ zh, height, smooth, glow }: Props) {
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const target = useRef(0);
  const current = useRef(0);
  const maxScroll = useRef(1);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const stops = zh
    ? [["从码头出发", "沿着白色灯塔旁的小路往南走，十分钟后就能看到帆船。"], ["穿过松林", "沿木栈道上山，在第一个岔路口向右转。"], ["山顶看日落", "观景台朝西，日落前半小时到达，能看到整片海湾。"]]
    : [["Start at the pier", "Walk south past the lighthouse. In ten minutes the sailboats come into view."], ["Through the pines", "Follow the boardwalk uphill and turn right at the first fork."], ["Sunset at the summit", "Reach the west lookout half an hour before sunset for a view of the bay."]];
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
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setRunning(false);
      } else {
        const node = scroller.current;
        if (!node) return;
        const real = clamp(node.scrollTop / maxScroll.current, 0, 1);
        target.current = real;
        current.current = real;
        setProgress(real);
        setRunning(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  useRaf(running, () => {
    const diff = target.current - current.current;
    if (Math.abs(diff) < 0.001) {
      current.current = target.current;
      setProgress(target.current);
      setRunning(false);
      return;
    }
    const next = current.current + diff * smooth;
    current.current = next;
    setProgress(next);
  });
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const node = event.currentTarget;
    maxScroll.current = Math.max(1, node.scrollHeight - node.clientHeight);
    const value = clamp(node.scrollTop / maxScroll.current, 0, 1);
    target.current = value;
    if (reduced) {
      current.current = value;
      setProgress(value);
      setRunning(false);
      return;
    }
    setRunning(true);
  };
  const value = clamp(progress, 0, 1);
  return (
    <div className="w-full">
      <div className="relative h-[170px] w-full overflow-hidden rounded-2xl border border-line bg-surface-2">
        <div
          role="progressbar"
          aria-label={zh ? "面板阅读进度" : "Panel reading progress"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value * 100)}
          className="pointer-events-none absolute left-0 top-0 z-10"
          style={{
            height,
            width: `${value * 100}%`,
            background: "linear-gradient(90deg, #0ca896, #5ae0be)",
            boxShadow: glow > 0 ? `0 0 ${12 * glow}px rgba(99,102,241,${0.7 * glow})` : "none",
          }}
        />
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label={zh ? "可滚动的阅读面板" : "Scrollable reading panel"}
          className={`h-full w-full overflow-y-auto rounded-2xl px-4 pb-5 outline-none ${focusRing}`}
          style={{ paddingTop: height + 12 }}
          onScroll={onScroll}
        >
          {stops.map(([name, description], index) => (
            <div className="mb-5" key={name}>
              <div className="relative h-[80px] overflow-hidden rounded-[8px]"><SceneArt scene={[0,5,2][index]} /></div>
              <p className="text-[15px] font-semibold" style={{ marginBlock: "8px 4px" }}>{name}</p>
              <p className="text-xs leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
        <span>{zh ? "阅读进度" : "Reading progress"}</span>
        <span className="tabular-nums">{Math.round(value * 100)}%</span>
      </div>
    </div>
  );
}
