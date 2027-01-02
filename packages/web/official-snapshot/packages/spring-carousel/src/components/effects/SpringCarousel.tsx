"use client";

import { useEffect, useId, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, Icon } from "./motion-kit";
import {
  nearestAnchorIndex,
  recentVelocity,
  rubberBand,
  type MotionSample,
} from "./interaction-math";

type Props = {
  zh: boolean;
  cardCount: number;
  gap: number;
  stiffness: number;
  compact?: boolean;
};

type DragSession = {
  pointerId: number;
  startClientX: number;
  startOffset: number;
  startIndex: number;
  samples: MotionSample[];
};

const ESCAPES = [
  {
    zh: "沿着海岸线",
    en: "Coastline",
  },
  {
    zh: "住进山谷",
    en: "Into the valley",
  },
  {
    zh: "星空露营",
    en: "Under open skies",
  },
  {
    zh: "林间慢行",
    en: "Forest trail",
  },
  {
    zh: "城市夜游",
    en: "City after dark",
  },
  {
    zh: "湖面醒来",
    en: "Lake at sunrise",
  },
];

function PostcardArt({
  scene,
  id,
  compact,
}: {
  scene: number;
  id: string;
  compact: boolean;
}) {
  const glow = compact ? 20 : 24;
  if (scene === 0) {
    return (
      <svg className="absolute inset-0 size-full" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor="#085674" />
            <stop offset="0.52" stopColor="#55b6c4" />
            <stop offset="1" stopColor="#ffba72" />
          </linearGradient>
          <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#008a96" />
            <stop offset="1" stopColor="#0a2d40" />
          </linearGradient>
        </defs>
        <rect width="200" height="240" fill={`url(#${id}-sky)`} />
        <circle cx="150" cy="68" r={glow} fill="#ffe4b1" opacity="0.95" />
        <circle cx="150" cy="68" r="34" fill="#ffd49b" opacity="0.14" />
        <path d="M0 124q42-12 86-2t114-4v122H0Z" fill={`url(#${id}-sea)`} />
        <path d="M0 147q56-12 110 3t90-7v97H0Z" fill="#15536c" opacity="0.85" />
        <path d="M0 174q62-15 122 2t78-3v67H0Z" fill="#0b3549" opacity="0.9" />
        <path d="M0 240v-96c28-3 47 7 64 25 15 16 33 18 55 24 20 5 38 19 46 47Z" fill="#082230" />
        <path d="M0 164c20-2 34 7 48 20" stroke="#f5cfa1" strokeOpacity="0.25" strokeWidth="1.5" fill="none" />
        <path d="M43 122V73l30 49Z" fill="#fff7e8" />
        <path d="M40 122V88l-17 34Z" fill="#ff9861" />
        <path d="M43 74V64l13 5Z" fill="#fa703e"/>
        <path d="M132 128h35m-40 5h14m5 0h26m-35 5h23m-17 5h10" fill="none" stroke="#ffdb97" strokeWidth="2" strokeLinecap="round"/>
        <path d="M21 125h55l-8 7H28Z" fill="#0b2a3b" />
        <path d="M103 82q5-5 10 0m5-4q5-5 10 0" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <g fill="#ffe8bd" opacity="0.5">
          <circle cx="131" cy="130" r="1.2" />
          <circle cx="146" cy="135" r="0.8" />
          <circle cx="162" cy="128" r="1" />
          <circle cx="118" cy="137" r="0.7" />
        </g>
      </svg>
    );
  }
  if (scene === 1) {
    return (
      <svg className="absolute inset-0 size-full" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#18265a" />
            <stop offset="0.52" stopColor="#7178ce" />
            <stop offset="1" stopColor="#ffd4a2" />
          </linearGradient>
        </defs>
        <rect width="200" height="240" fill={`url(#${id}-sky)`} />
        <circle cx="150" cy="67" r={glow} fill="#ffe8c2" opacity="0.92" />
        <circle cx="150" cy="67" r="36" fill="#ffe1b5" opacity="0.13" />
        <g fill="#fff" opacity="0.5">
          <circle cx="34" cy="38" r="1" />
          <circle cx="59" cy="62" r="0.8" />
          <circle cx="84" cy="31" r="1.1" />
          <circle cx="115" cy="49" r="0.7" />
          <circle cx="172" cy="29" r="0.9" />
          <circle cx="25" cy="79" r="0.6" />
        </g>
        <path d="M0 154 45 108l24 25 34-41 35 40 29-27 33 26v109H0Z" fill="#4c4d88" />
        <path d="m103 92 16 18-10-2-7 8-9-9-6 3Z" fill="#f5efff" opacity="0.92" />
        <path d="m149 105 9 8-9-2-9 5Z" fill="#eee8ff" opacity="0.7" />
        <path d="M0 174 39 139l45 22 38-18 39 20 39-14v91H0Z" fill="#2b345f" />
        <path d="M0 199q35-15 64-4t66-1 70-11v57H0Z" fill="#141e43" />
        <path d="M52 240c6-27 15-40 26-51 11-11 12-22 6-32" stroke="#f8d7a7" strokeOpacity="0.45" strokeWidth="2.2" fill="none" />
        <path d="M0 207q46-13 75-22" stroke="#8b91d6" strokeOpacity="0.25" strokeWidth="1.2" fill="none" />
        <path d="M19 199q5-5 10 0m8-5q5-5 10 0" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (scene === 2) {
    return (
      <svg className="absolute inset-0 size-full" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#131131" />
            <stop offset="0.55" stopColor="#4d2a68" />
            <stop offset="1" stopColor="#ba5d81" />
          </linearGradient>
          <radialGradient id={`${id}-glow`}>
            <stop offset="0" stopColor="#ffd99c" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffd99c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="240" fill={`url(#${id}-sky)`} />
        <path d="M157 39a21 21 0 1 0 16 33 18 18 0 0 1-16-33Z" fill="#ffe8b0" opacity="0.95" />
        <g fill="#fff">
          <circle cx="31" cy="34" r="1.2" opacity="0.8" />
          <circle cx="70" cy="52" r="0.8" opacity="0.7" />
          <circle cx="110" cy="27" r="1" opacity="0.65" />
          <circle cx="128" cy="63" r="0.7" opacity="0.8" />
          <circle cx="46" cy="90" r="0.8" opacity="0.7" />
          <circle cx="172" cy="92" r="0.9" opacity="0.65" />
          <circle cx="16" cy="68" r="0.7" opacity="0.5" />
          <circle cx="89" cy="78" r="0.6" opacity="0.6" />
          <circle cx="143" cy="18" r="0.7" opacity="0.6" />
        </g>
        <circle cx="67" cy="171" r="42" fill={`url(#${id}-glow)`} />
        <path d="M0 191q45-27 88-3t112-17v69H0Z" fill="#362343" />
        <path d="M0 213q55-23 112-4t88-11v42H0Z" fill="#1a1429" />
        <path d="m40 188 24-39 24 39Z" fill="#ffb866" />
        <path d="m57 188 7-21 7 21Z" fill="#47223f" />
        <path d="m38 188 26-39 3 4-26 38Z" fill="#ffe2a3" opacity="0.5" />
        <path d="M0 161q7-18 14 0m6-9q4-11 8 0" stroke="#1a1429" strokeWidth="3" strokeLinecap="round" fill="none" />
        <g fill="#ffe6a8" opacity="0.8">
          <circle cx="76" cy="151" r="1.1" />
          <circle cx="86" cy="160" r="0.8" />
          <circle cx="57" cy="156" r="0.7" />
        </g>
      </svg>
    );
  }
  if (scene === 3) {
    return (
      <svg className="absolute inset-0 size-full" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#0c2b2d" />
            <stop offset="0.55" stopColor="#266854" />
            <stop offset="1" stopColor="#b6e0ba" />
          </linearGradient>
        </defs>
        <rect width="200" height="240" fill={`url(#${id}-sky)`} />
        <circle cx="148" cy="55" r="28" fill="#e9f4c9" opacity="0.22" />
        <circle cx="148" cy="55" r="15" fill="#f3f7d8" opacity="0.65" />
        <path d="M0 146 35 92l21 32 19-24 22 31 21-19 25 28 24-35 27 26 26-16v126H0Z" fill="#337863" opacity="0.55" />
        <path d="M0 171q45-13 91 1t109-8v76H0Z" fill="#1c5a4a" />
        <g fill="#164b3e">
          <path d="m22 156 15-45 15 45Z" />
          <path d="m34 166 18-55 18 55Z" />
          <path d="m126 158 15-47 15 47Z" />
          <path d="m148 166 19-59 19 59Z" />
          <path d="m73 149 12-38 12 38Z" />
        </g>
        <path d="M0 198q53-8 94 4t106-3v41H0Z" fill="#0d362e" />
        <path d="M92 240c9-17 8-24 2-35-4-8 7-15 17-22" stroke="#9cdbc6" strokeOpacity="0.58" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M90 240c9-17 7-23 1-34-4-9 6-15 17-23" stroke="#d3f4e5" strokeOpacity="0.32" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <g fill="#f8e390" opacity="0.8">
          <circle cx="44" cy="113" r="1.2" />
          <circle cx="109" cy="101" r="1" />
          <circle cx="166" cy="124" r="1.2" />
          <circle cx="29" cy="141" r="0.8" />
        </g>
      </svg>
    );
  }
  if (scene === 4) {
    return (
      <svg className="absolute inset-0 size-full" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#0c1230" />
            <stop offset="0.56" stopColor="#2b1d5c" />
            <stop offset="1" stopColor="#6a2f6d" />
          </linearGradient>
          <linearGradient id={`${id}-neon`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ff6f9c" />
            <stop offset="1" stopColor="#ffd166" />
          </linearGradient>
        </defs>
        <rect width="200" height="240" fill={`url(#${id}-sky)`} />
        <circle cx="157" cy="42" r="13" fill="#ffe8c0" opacity="0.75" />
        <path d="M0 240V151h24v-28h19v46h15v-67h24v31h17v-52h24v72h18v-42h22v39h20v-26h17v108Z" fill="#10142f" />
        <path d="M0 240v-58h33v-19h19v41h23v-27h34v25h21v-36h25v40h19v-20h26v54Z" fill="#080c1d" />
        <g fill="#ffd98a">
          <rect x="47" y="132" width="4" height="5" opacity="0.9" />
          <rect x="54" y="145" width="4" height="5" opacity="0.55" />
          <rect x="87" y="116" width="4" height="4" opacity="0.8" />
          <rect x="96" y="128" width="4" height="5" opacity="0.55" />
          <rect x="125" y="139" width="5" height="5" opacity="0.8" />
          <rect x="155" y="127" width="4" height="5" opacity="0.65" />
          <rect x="30" y="166" width="4" height="5" opacity="0.85" />
          <rect x="108" y="173" width="4" height="5" opacity="0.6" />
        </g>
        <g fill="#77d7ff" opacity="0.75">
          <rect x="20" y="165" width="3" height="4" />
          <rect x="62" y="166" width="4" height="4" />
          <rect x="113" y="139" width="3" height="4" />
          <rect x="167" y="146" width="4" height="4" />
        </g>
        <rect x="57" y="108" width="38" height="13" rx="3" fill={`url(#${id}-neon)`} />
        <path d="M64 114h24" stroke="#2b153d" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M35 197v-42" stroke="#111733" strokeWidth="2" />
        <path d="M27 160q8-8 16 0" stroke="#ffd98a" strokeWidth="2" fill="none" />
        <circle cx="35" cy="157" r="3" fill="#ffe6a8" />
        <path d="M0 214q48-7 105-2t95-3v31H0Z" fill="#050812" />
        <path d="M136 213c-8-10-7-21 1-29" stroke="#ff7e9d" strokeOpacity="0.3" strokeWidth="7" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#17294d" />
          <stop offset="0.52" stopColor="#5078a1" />
          <stop offset="1" stopColor="#ffbf85" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f7399" />
          <stop offset="1" stopColor="#142943" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#ffe6ad" stopOpacity="0.65" />
          <stop offset="1" stopColor="#ffd49a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="240" fill={`url(#${id}-sky)`} />
      <circle cx="100" cy="106" r="46" fill={`url(#${id}-sun)`} />
      <circle cx="100" cy="106" r={glow} fill="#ffe5b2" opacity="0.96" />
      <path d="M0 103 35 78l24 15 34-28 38 31 31-22 38 23v34H0Z" fill="#344c76" />
      <path d="m93 65 13 12-8-2-5 6-6-6-5 2Z" fill="#e9efff" opacity="0.65" />
      <path d="M0 112h200v128H0Z" fill={`url(#${id}-water)`} />
      <g stroke="#ffd9a3" strokeLinecap="round" opacity="0.65">
        <path d="M87 121h26" strokeWidth="2" />
        <path d="M76 132h48" strokeWidth="1.6" opacity="0.7" />
        <path d="M83 145h34" strokeWidth="1.4" opacity="0.55" />
        <path d="M94 158h16" strokeWidth="1.2" opacity="0.45" />
        <path d="M64 170h60" strokeWidth="1" opacity="0.3" />
      </g>
      <path d="M0 240v-35q17-2 27-16 5 13 17 17 8 3 9 13 14-3 24-17 5 10 15 15 8 3 11 23Z" fill="#0e2137" />
      <g stroke="#13283e" strokeWidth="1.4" strokeLinecap="round">
        <path d="M176 240v-44" />
        <path d="M176 208q-8-5-10-13" />
        <path d="M176 214q8-6 11-14" />
        <path d="M176 198v-9" />
      </g>
      <path d="M29 198q15-6 30 0" stroke="#ffd49a" strokeOpacity="0.28" strokeWidth="1" fill="none" />
    </svg>
  );
}

export function SpringCarousel({ zh, cardCount, gap, stiffness, compact = false }: Props) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = clamp(Math.round(cardCount), 1, ESCAPES.length);
  const safeGap = Math.max(0, Math.round(gap));
  const safeStiffness = Math.max(1, stiffness);
  const rootRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const animationRef = useRef<ReturnType<typeof animate> | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const indexRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(compact ? 252 : 316);
  const [announcement, setAnnouncement] = useState("");

  const height = compact ? 198 : 304;
  const padX = 2;
  const available = Math.max(120, viewportWidth - padX * 2);
  const cardWidth = Math.round(available * (compact ? 0.69 : 0.73));
  const step = cardWidth + safeGap;
  const contentWidth = count * cardWidth + (count - 1) * safeGap;
  const maxScroll = Math.max(0, contentWidth - available);
  const anchors = Array.from({ length: count }, (_, item) =>
    -Math.min(item * step, maxScroll),
  );
  const anchorsRef = useRef(anchors);
  anchorsRef.current = anchors;
  const footerTop = compact ? 8 : 12;
  const footerHeight = compact ? 28 : 34;
  const footerBottom = 2;
  const cardHeight = height - footerTop - footerHeight - footerBottom;

  const activeIndex = clamp(index, 0, count - 1);

  const stopAnimation = () => {
    animationRef.current?.stop();
    animationRef.current = null;
    x.stop();
  };

  const settleTo = (target: number, velocityPxPerMs = 0) => {
    const safeTarget = clamp(Math.round(target), 0, count - 1);
    const anchor = anchorsRef.current[safeTarget] ?? 0;
    stopAnimation();
    indexRef.current = safeTarget;
    setIndex(safeTarget);
    setAnnouncement(
      zh
        ? `第 ${safeTarget + 1} 张，共 ${count} 张：${ESCAPES[safeTarget].zh}`
        : `Card ${safeTarget + 1} of ${count}: ${ESCAPES[safeTarget].en}`,
    );
    if (reduced) {
      x.set(anchor);
      return;
    }
    const lastAnchor = anchorsRef.current[anchorsRef.current.length - 1] ?? 0;
    const atStart = anchor === 0;
    const atEnd = anchor === lastAnchor;
    let velocity = velocityPxPerMs * 1000;
    if ((atStart && velocity > 0) || (atEnd && velocity < 0)) velocity = 0;
    const edge = atStart || atEnd;
    const baseDamping = Math.max(16, Math.round(2 * Math.sqrt(safeStiffness) * 0.82));
    const damping = edge
      ? Math.max(baseDamping, Math.round(2 * Math.sqrt(safeStiffness) * 1.05))
      : baseDamping;
    const targetX = anchor;
    animationRef.current = animate(x, targetX, {
      type: "spring",
      stiffness: safeStiffness,
      damping,
      mass: 1,
      velocity: clamp(velocity, -3000, 3000),
      restDelta: 0.5,
      restSpeed: 0.5,
      onComplete: () => {
        animationRef.current = null;
        x.set(targetX);
      },
    });
  };

  const cancelDrag = () => {
    const session = dragRef.current;
    if (!session) return;
    dragRef.current = null;
    setDragging(false);
    const restore = clamp(session.startIndex, 0, count - 1);
    indexRef.current = restore;
    setIndex(restore);
    settleTo(restore, 0);
  };

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const measure = () => {
      const next = Math.round(node.clientWidth);
      if (next > 0) setViewportWidth(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const safe = clamp(indexRef.current, 0, count - 1);
    stopAnimation();
    dragRef.current = null;
    setDragging(false);
    indexRef.current = safe;
    setIndex(safe);
    const anchor = anchorsRef.current[safe] ?? 0;
    x.jump(anchor);
    // Reset the track only when the measurable layout changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewportWidth, safeGap, count, compact]);

  useEffect(
    () => () => {
      animationRef.current?.stop();
      animationRef.current = null;
      x.stop();
      dragRef.current = null;
    },
    [x],
  );

  const instructions = zh
    ? "左右拖动卡片，或使用左右方向键切换"
    : "Drag sideways or use the left and right arrow keys";

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription={zh ? "轮播" : "carousel"}
      aria-label={zh ? `周末灵感卡片。${instructions}` : `Weekend notes carousel. ${instructions}`}
      tabIndex={0}
      className={`relative flex w-full flex-col rounded-xl ${focusRing}`}
      style={{ height }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && dragRef.current) {
          event.preventDefault();
          cancelDrag();
          return;
        }
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (dragRef.current) {
          dragRef.current = null;
          setDragging(false);
        }
        const next = clamp(
          indexRef.current + (event.key === "ArrowRight" ? 1 : -1),
          0,
          count - 1,
        );
        settleTo(next, 0);
      }}
    >
      <div className="relative flex min-h-0 flex-1 items-center">
        <div
          className={`relative w-full touch-pan-y select-none overflow-hidden ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{ height: cardHeight }}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            if (dragRef.current) return;
            stopAnimation();
            rootRef.current?.focus({ preventScroll: true });
            const now = event.timeStamp || performance.now();
            const session: DragSession = {
              pointerId: event.pointerId,
              startClientX: event.clientX,
              startOffset: x.get(),
              startIndex: indexRef.current,
              samples: [{ value: x.get(), time: now }],
            };
            dragRef.current = session;
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const session = dragRef.current;
            if (!session || session.pointerId !== event.pointerId) return;
            const raw = session.startOffset + (event.clientX - session.startClientX);
            const limit = anchorsRef.current[anchorsRef.current.length - 1] ?? 0;
            let next = raw;
            if (raw > 0) {
              next = rubberBand(raw, Math.max(1, viewportWidth));
            } else if (raw < limit) {
              next = limit - rubberBand(limit - raw, Math.max(1, viewportWidth));
            }
            x.set(next);
            const now = event.timeStamp || performance.now();
            session.samples.push({ value: next, time: now });
            if (session.samples.length > 10) session.samples.shift();
            const preview = nearestAnchorIndex(next, anchorsRef.current);
            if (preview !== indexRef.current) {
              indexRef.current = preview;
              setIndex(preview);
            }
          }}
          onPointerUp={(event) => {
            const session = dragRef.current;
            if (!session || session.pointerId !== event.pointerId) return;
            session.samples.push({
              value: x.get(),
              time: event.timeStamp || performance.now(),
            });
            if (session.samples.length > 10) session.samples.shift();
            dragRef.current = null;
            setDragging(false);
            const velocity = recentVelocity(session.samples, 100, 3);
            const projected = x.get() + velocity * 120;
            const target = nearestAnchorIndex(projected, anchorsRef.current);
            settleTo(target, velocity);
          }}
          onPointerCancel={(event) => {
            if (dragRef.current?.pointerId === event.pointerId) cancelDrag();
          }}
          onLostPointerCapture={(event) => {
            if (dragRef.current?.pointerId === event.pointerId) cancelDrag();
          }}
        >
          <motion.div
            className="flex shrink-0 items-stretch will-change-transform"
            style={{
              x,
              gap: safeGap,
              paddingLeft: padX,
              paddingRight: padX,
              height: cardHeight,
            }}
          >
            {ESCAPES.slice(0, count).map((escape, item) => {
              const active = item === activeIndex;
              return (
                <article
                  key={escape.en}
                  role="group"
                  aria-roledescription={zh ? "幻灯片" : "slide"}
                  aria-label={`${item + 1} / ${count}: ${escape[zh ? "zh" : "en"]}`}
                  className="relative shrink-0 overflow-hidden text-white"
                  style={{
                    width: cardWidth,
                    height: cardHeight,
                    borderRadius: compact ? 16 : 20,
                    opacity: active ? 1 : 0.64,
                    transform: active ? "scale(1)" : "scale(.92)",
                    transition: reduced
                      ? "none"
                      : "transform 240ms cubic-bezier(.2,.8,.2,1), opacity 240ms ease",
                  }}
                >
                  <PostcardArt scene={item} id={`${uid}-${item}`} compact={compact} />
                  <div
                    className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-8 font-semibold tracking-tight"
                    style={{
                      background: "linear-gradient(transparent, rgba(5,16,35,.84))",
                      fontSize: compact ? 16 : 20,
                      opacity: active ? 1 : 0,
                      transition: reduced ? "none" : "opacity 200ms ease",
                    }}
                  >
                    {escape[zh ? "zh" : "en"]}
                  </div>
                </article>
              );
            })}
          </motion.div>
        </div>
      </div>

      <div
        className="relative z-10 flex shrink-0 items-center justify-between"
        style={{
          height: footerTop + footerHeight + footerBottom,
          padding: `${footerTop}px ${padX}px ${footerBottom}px`,
        }}
      >
        <div
          className="flex items-center"
          role="group"
          aria-label={zh ? "选择卡片" : "Choose a card"}
        >
          {ESCAPES.slice(0, count).map((escape, item) => {
            const selected = item === activeIndex;
            return (
              <button
                key={escape.en}
                type="button"
                aria-current={selected ? "true" : undefined}
                aria-label={
                  zh
                    ? `查看第 ${item + 1} 张：${escape.zh}`
                    : `Show card ${item + 1}: ${escape.en}`
                }
                className={`grid h-7 place-items-center rounded-full ${focusRing}`}
                style={{ paddingInline: 6 }}
                onClick={() => settleTo(item, 0)}
              >
                <span
                  aria-hidden
                  className="block rounded-full"
                  style={{
                    width: selected ? (compact ? 13 : 16) : compact ? 4 : 5,
                    height: compact ? 4 : 5,
                    background: selected
                      ? "var(--color-ink)"
                      : "color-mix(in srgb, var(--color-muted) 45%, transparent)",
                    transition: reduced
                      ? "none"
                      : "width 240ms cubic-bezier(.2,.8,.2,1), background-color 240ms ease",
                  }}
                />
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={zh ? "上一张卡片" : "Previous card"}
            disabled={activeIndex === 0}
            className={`grid rotate-180 place-items-center rounded-full border border-line bg-surface/60 text-ink backdrop-blur-sm transition-colors hover:bg-surface-3 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-surface/60 ${focusRing}`}
            style={{ width: footerHeight, height: footerHeight, background: "color-mix(in srgb, var(--color-ink) 10%, transparent)" }}
            onClick={() => settleTo(activeIndex - 1, 0)}
          >
            <Icon name="arrow" size={compact ? 15 : 18} />
          </button>
          <button
            type="button"
            aria-label={zh ? "下一张卡片" : "Next card"}
            disabled={activeIndex === count - 1}
            className={`grid place-items-center rounded-full border border-line bg-surface/60 text-ink backdrop-blur-sm transition-colors hover:bg-surface-3 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-surface/60 ${focusRing}`}
            style={{ width: footerHeight, height: footerHeight, background: "color-mix(in srgb, var(--color-ink) 10%, transparent)" }}
            onClick={() => settleTo(activeIndex + 1, 0)}
          >
            <Icon name="arrow" size={compact ? 15 : 18} />
          </button>
        </div>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
      <span className="sr-only">{instructions}</span>
    </div>
  );
}
