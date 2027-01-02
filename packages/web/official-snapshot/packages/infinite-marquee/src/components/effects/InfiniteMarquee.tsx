"use client";
import { controlSurface } from "./control-surfaces";
import { useRef, useState, useEffect } from "react";
import { row, frame, accent, useClock } from "./interaction-tools";

export function InfiniteMarquee({ zh, gap, period }: { zh: boolean; gap: number; period: number }) {
  const [hover, setHover] = useState(false);
  const [boost, setBoost] = useState(false);
  const [paused, setPaused] = useState(false);
  const { ref, time, reduced } = useClock(!paused);
  const track = useRef<HTMLSpanElement>(null);
  const phase = useRef(0),
    last = useRef(0);
  useEffect(() => {
    phase.current =
      (phase.current + ((time - last.current) * (boost ? 2 : hover ? 0.25 : 1)) / period) % 1;
    last.current = time;
    if (track.current) track.current.style.transform = "translateX(" + -phase.current * 50 + "%)";
  }, [time, period, hover, boost]);
  useEffect(() => {
    if (!boost) return;
    const timer = setTimeout(() => setBoost(false), 400);
    return () => clearTimeout(timer);
  }, [boost]);
  const words = zh ? "日出 · 山间 · 湖畔 · 海岸 · 黄昏" : "Dawn · Ridge · Lake · Coast · Dusk";
  return (
    <button
      type="button"
      ref={ref}
      aria-label={words}
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onWheel={() => setBoost(true)}
      style={{
        ...frame, ...controlSurface,
        height: 96,
        display: "flex",
        justifyContent: "flex-start",
        fontSize: 26,
        fontWeight: 700,
      }}
    >
      {reduced ? (
        <span style={{ fontSize: 16, width: "100%" }}>{words}</span>
      ) : (
        <span aria-hidden ref={track} style={{ ...row, gap: 0, flexShrink: 0 }}>
          {[0, 1].map((i) => (
            <span key={i} style={{ ...row, gap, paddingRight: gap, whiteSpace: "nowrap" }}>
              {words.split(" · ").map((w) => (
                <span key={w}>
                  {w} <b style={{ color: accent }}>✳</b>
                </span>
              ))}
            </span>
          ))}
        </span>
      )}
    </button>
  );
}
