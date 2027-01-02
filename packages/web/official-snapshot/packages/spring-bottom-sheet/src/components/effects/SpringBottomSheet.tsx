"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useMotionValue } from "motion/react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import {
  clampRange,
  closestStopIndex,
  recentVelocity,
  type MotionSample,
} from "./interaction-math";
import { clamp, focusRing, useRaf } from "./motion-kit";

type Props = {
  zh: boolean;
  snapCount: number;
  stiffness: number;
  damping: number;
  compact?: boolean;
};

type DragSession = {
  pointerId: number;
  startY: number;
  startTop: number;
  lastTop: number;
  startIndex: number;
  samples: MotionSample[];
};

type SpringState = {
  target: number;
  velocity: number;
  stiffness: number;
  damping: number;
};

type CategoryId = "all" | "coast" | "hills" | "town";
type PreferenceId = "pets" | "breakfast" | "quiet";

const CATEGORIES: {
  id: CategoryId;
  zh: string;
  en: string;
  stays: number;
  price: number;
}[] = [
  { id: "all", zh: "全部", en: "All", stays: 12, price: 480 },
  { id: "coast", zh: "海岸", en: "Coast", stays: 5, price: 820 },
  { id: "hills", zh: "山野", en: "Hills", stays: 4, price: 560 },
  { id: "town", zh: "古镇", en: "Town", stays: 3, price: 480 },
];

const PREFERENCES: { id: PreferenceId; zh: string; en: string }[] = [
  { id: "pets", zh: "可带宠物", en: "Pet friendly" },
  { id: "breakfast", zh: "含早餐", en: "Breakfast" },
  { id: "quiet", zh: "安静房源", en: "Quiet" },
];

function stopTop(index: number, count: number, topMin: number, topMax: number) {
  return topMax - (index / (count - 1)) * (topMax - topMin);
}

function stopLabel(index: number, count: number, zh: boolean) {
  if (index === 0) return zh ? "收起" : "Collapsed";
  if (index === count - 1) return zh ? "展开" : "Expanded";
  if (count === 4 && index === 2) return zh ? "大半" : "Mostly open";
  return zh ? "半开" : "Halfway";
}

export function SpringBottomSheet({
  zh,
  snapCount,
  stiffness,
  damping,
  compact = false,
}: Props) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const height = compact ? 198 : 300;
  const peek = compact ? 54 : 70;
  const topMin = compact ? 60 : 88;
  const topMax = height - peek;
  const panelHeight = height - topMin;
  const count = clamp(Math.round(snapCount), 2, 4);
  const springStiffness = clamp(Math.round(stiffness), 80, 600);
  const springDamping = clamp(Math.round(damping), 8, 60);

  const [stop, setStop] = useState(count - 1);
  const [dragging, setDragging] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [category, setCategory] = useState<CategoryId>("all");
  const [preferences, setPreferences] = useState<PreferenceId[]>([]);
  const stopRef = useRef(count - 1);
  const dragRef = useRef<DragSession | null>(null);
  const springRef = useRef<SpringState | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(stopTop(count - 1, count, topMin, topMax));

  const safeStop = clamp(stop, 0, count - 1);
  const activeCategory = CATEGORIES.find((item) => item.id === category) ?? CATEGORIES[0];

  const stopSpring = () => {
    springRef.current = null;
    setAnimating(false);
  };

  const commitStop = (index: number) => {
    const next = clamp(index, 0, count - 1);
    stopRef.current = next;
    setStop(next);
    return next;
  };

  const settleTo = (index: number, velocity: number) => {
    const nextIndex = commitStop(index);
    const target = stopTop(nextIndex, count, topMin, topMax);
    const current = clampRange(y.get(), topMin, topMax);
    if (reduced || Math.abs(current - target) < 0.1) {
      springRef.current = null;
      y.set(target);
      setAnimating(false);
      return;
    }
    springRef.current = {
      target,
      velocity: clamp(velocity * 1000, -2800, 2800),
      stiffness: springStiffness,
      damping: springDamping,
    };
    setAnimating(true);
  };

  const releaseCapture = (pointerId: number) => {
    const node = handleRef.current;
    if (!node) return;
    try {
      if (node.hasPointerCapture(pointerId)) node.releasePointerCapture(pointerId);
    } catch {
      /* pointer capture can already be gone when the browser cancels a gesture */
    }
  };

  const cancelDrag = () => {
    const session = dragRef.current;
    if (!session) return;
    dragRef.current = null;
    setDragging(false);
    releaseCapture(session.pointerId);
    settleTo(session.startIndex, 0);
  };

  useRaf(animating, (delta) => {
    const spring = springRef.current;
    if (!spring) {
      setAnimating(false);
      return;
    }
    const elapsed = clamp(delta, 1, 64);
    const steps = Math.max(1, Math.ceil(elapsed / 6));
    const dt = elapsed / steps / 1000;
    let position = y.get();
    let velocity = spring.velocity;
    for (let step = 0; step < steps; step += 1) {
      const force =
        -spring.stiffness * (position - spring.target) - spring.damping * velocity;
      velocity += force * dt;
      position += velocity * dt;
      if (position < topMin) {
        position = topMin;
        if (velocity < 0) velocity = 0;
      } else if (position > topMax) {
        position = topMax;
        if (velocity > 0) velocity = 0;
      }
    }
    y.set(position);
    spring.velocity = velocity;
    if (Math.abs(position - spring.target) < 0.3 && Math.abs(velocity) < 2) {
      y.set(spring.target);
      springRef.current = null;
      setAnimating(false);
    }
  });

  useEffect(() => {
    stopSpring();
    dragRef.current = null;
    setDragging(false);
    const next = clamp(stopRef.current, 0, count - 1);
    stopRef.current = next;
    setStop(next);
    y.set(stopTop(next, count, topMin, topMax));
    // Layouts only jump stops when the available stage or stop count changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, compact]);

  useEffect(() => {
    if (!reduced) return;
    const next = clamp(stopRef.current, 0, count - 1);
    springRef.current = null;
    setAnimating(false);
    y.set(stopTop(next, count, topMin, topMax));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(
    () => () => {
      springRef.current = null;
      dragRef.current = null;
    },
    [],
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    stopSpring();
    const current = clampRange(y.get(), topMin, topMax);
    const baseIndex = closestStopIndex(current, topMax, topMin, count, 0);
    commitStop(baseIndex);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* ignore capture failures and keep the drag inside the stage */
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startTop: current,
      lastTop: current,
      startIndex: baseIndex,
      samples: [{ value: current, time: event.timeStamp }],
    };
    setDragging(true);
    event.currentTarget.focus({ preventScroll: true });
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const session = dragRef.current;
    if (!session || session.pointerId !== event.pointerId) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (
      rect &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    ) {
      cancelDrag();
      return;
    }
    const next = clampRange(
      session.startTop + (event.clientY - session.startY),
      topMin,
      topMax,
    );
    session.lastTop = next;
    session.samples.push({ value: next, time: event.timeStamp });
    if (session.samples.length > 16) session.samples.shift();
    y.set(next);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const session = dragRef.current;
    if (!session || session.pointerId !== event.pointerId) return;
    session.samples.push({
      value: session.lastTop,
      time: event.timeStamp || performance.now(),
    });
    dragRef.current = null;
    setDragging(false);
    releaseCapture(event.pointerId);
    const velocity = recentVelocity(session.samples, 100, 2.4);
    const target = closestStopIndex(
      session.lastTop,
      topMax,
      topMin,
      count,
      velocity,
    );
    settleTo(target, velocity);
  };

  const onPointerAbort = (event: ReactPointerEvent<HTMLDivElement>) => {
    const session = dragRef.current;
    if (!session || session.pointerId !== event.pointerId) return;
    cancelDrag();
  };

  const onHandleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    event.preventDefault();
    if (dragRef.current) cancelDrag();
    const current = stopRef.current;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : clamp(
              current + (event.key === "ArrowUp" ? 1 : -1),
              0,
              count - 1,
            );
    if (next !== current) settleTo(next, 0);
  };

  const togglePreference = (id: PreferenceId) => {
    setPreferences((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const visibleHeight = height - stopTop(safeStop, count, topMin, topMax);
  const categoriesVisible = visibleHeight >= (compact ? 86 : 108);
  const preferencesVisible = visibleHeight >= 162;
  const summary = zh ? `${activeCategory.stays} 家住宿` : `${activeCategory.stays} stays`;
  const price = zh ? `¥${activeCategory.price} 起` : `From $${Math.round(activeCategory.price / 7)}`;
  const transition = reduced ? "none" : "background-color 180ms ease, color 180ms ease, border-color 180ms ease";

  return (
    <div
      ref={rootRef}
      data-stop={safeStop}
      data-dragging={dragging ? "true" : "false"}
      className="relative w-full select-none overflow-hidden rounded-[22px] border border-line"
      style={{ height, background: "#b8dbe1" }}
      onPointerLeave={() => {
        if (dragRef.current) cancelDrag();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && dragRef.current) {
          event.preventDefault();
          cancelDrag();
        }
      }}
    >
      <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 300 200" preserveAspectRatio="none">
        <defs>
          <pattern id={`blocks-${uid}`} patternUnits="userSpaceOnUse" width="48" height="36" patternTransform="rotate(-20)">
            <rect width="48" height="36" fill="#f9f6e9" />
            <rect x="2" y="2" width="24" height="32" fill="#e7dfce" rx="3" />
            <rect x="29" y="2" width="17" height="32" fill="#ece6d6" rx="3" />
          </pattern>
        </defs>
        <path fill={`url(#blocks-${uid})`} stroke="#fff7db" strokeWidth="6"
          d="M-6 -8H227Q212 5 232 25T226 60L182 73Q145 84 175 108T144 151L64 210H-6Z" />
        <path fill="#9cca9b" d="M-2 6L40 -9L70 42L21 60L-2 47ZM145 10L184 -5L195 19L156 34ZM48 124L87 112L105 151L58 163Z" />
        <path stroke="white" strokeWidth="6" fill="none" d="M-8 86L227 3M62 -5L120 152M-5 131L213 52" />
        <path stroke="#14766a" strokeWidth="3" strokeDasharray="4 6" strokeLinecap="round" fill="none"
          d="M33 118L98 94L81 54L176 21L188 49L145 65L155 94"/>
        <path fill="white" d="M253 43l12-21v21zm15-16 10 16h-10zm-17 18h30l-6 5h-18Z"/>
        <path stroke="white" opacity=".65" strokeLinecap="round" d="M250 54h18m3 0h7m-18 4h12m-53 22h16m-6 5h13"/>
      </svg>
      <span aria-hidden className="absolute left-[54%] grid size-8 place-items-center rounded-full border-[3px] border-white bg-[#116451] text-white shadow-md"
        style={{ top: topMin * .38 - 16 }}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
          <path d="M2 9 10 2l8 7v8h-6v-5H8v5H2Z" />
        </svg>
      </span>
      <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#183732] shadow-sm">
        {zh ? "海湾" : "The bay"}
      </span>
      <motion.div
        className="absolute inset-x-0 top-0"
        style={{
          y,
          height: panelHeight,
          borderTopLeftRadius: compact ? 22 : 26,
          borderTopRightRadius: compact ? 22 : 26,
          background:
            "linear-gradient(180deg, color-mix(in srgb, var(--color-surface) 94%, #ffffff 6%) 0%, var(--color-surface) 34%, var(--color-surface) 100%)",
          borderTop: "1px solid color-mix(in srgb, var(--color-line) 88%, #ffffff 12%)",
          boxShadow:
            "0 -18px 38px -22px rgba(15,23,42,0.55), inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      >
        <div
          className="flex h-full flex-col"
          style={{
            paddingLeft: compact ? 14 : 18,
            paddingRight: compact ? 14 : 18,
            paddingBottom: compact ? 12 : 18,
          }}
        >
          <div
            className="relative flex shrink-0 justify-center"
            style={{ height: compact ? 24 : 32 }}
          >
            <span aria-hidden className="absolute right-0 top-1/2 -translate-y-1/2 font-mono text-[10px] tabular-nums text-muted">
              {safeStop + 1}/{count}
            </span>
            <div
              ref={handleRef}
              role="slider"
              tabIndex={0}
              aria-label={zh ? "抽屉档位" : "Sheet stop"}
              aria-orientation="vertical"
              aria-valuemin={1}
              aria-valuemax={count}
              aria-valuenow={safeStop + 1}
              aria-valuetext={`${stopLabel(safeStop, count, zh)} · ${safeStop + 1}/${count}`}
              aria-describedby={`sheet-hint-${uid}`}
              className={`flex h-full w-24 touch-none select-none items-center justify-center rounded-full ${focusRing} ${
                dragging ? "cursor-grabbing" : "cursor-grab"
              }`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerAbort}
              onLostPointerCapture={(event) => {
                const session = dragRef.current;
                if (session && session.pointerId === event.pointerId) cancelDrag();
              }}
              onKeyDown={onHandleKeyDown}
              onBlur={() => {
                if (dragRef.current) cancelDrag();
              }}
            >
              <span
                aria-hidden
                className="block rounded-full"
                style={{
                  width: dragging ? 68 : 46,
                  height: 4,
                  background: dragging ? "var(--color-ink)" : "color-mix(in srgb, var(--color-ink) 46%, transparent)",
                  transition: reduced ? "none" : "background-color 180ms ease, width 180ms ease",
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <strong className={compact ? "text-sm" : "text-base"}>{zh ? "周末住宿" : "Weekend stays"}</strong>
            <span className="text-xs tabular-nums text-muted" aria-live="polite">{summary}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" style={{ marginTop: compact ? 10 : 16, opacity: categoriesVisible || dragging ? 1 : 0, transition: reduced ? "none" : "opacity 150ms ease" }}
            inert={!categoriesVisible}>
            {CATEGORIES.map((item) => {
              const selected = item.id === category;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(item.id)}
                  className={`rounded-full ${focusRing}`}
                  style={{
                    height: compact ? 30 : 36,
                    fontSize: compact ? 12 : 13,
                    fontWeight: 500,
                    background: selected ? "#147061" : "var(--color-surface-3)",
                    color: selected ? "white" : "var(--color-ink)",
                    transition,
                  }}
                >
                  {zh ? item.zh : item.en}
                </button>
              );
            })}
          </div>
          {!compact && (
            <div className="mt-3 flex justify-between gap-1" inert={!preferencesVisible}
              style={{ opacity: preferencesVisible || dragging ? 1 : 0, transition: reduced ? "none" : "opacity 150ms ease" }}>
              {PREFERENCES.map((item) => {
                const selected = preferences.includes(item.id);
                return (
                  <button key={item.id} type="button" aria-pressed={selected}
                    onClick={() => togglePreference(item.id)}
                    className={`inline-flex h-8 items-center gap-1 rounded-md ${focusRing}`}
                    style={{ fontSize: 11, fontWeight: 500 }}>
                    <span aria-hidden className="grid size-3.5 place-items-center rounded border border-line"
                      style={{ background: selected ? "#147061" : "var(--color-surface-2)", color: "white", transition }}>
                      {selected && "✓"}
                    </span>
                    {zh ? item.zh : item.en}
                  </button>
                );
              })}
            </div>
          )}
          <div className="mt-auto flex items-center justify-between border-t border-line pt-2 text-xs text-muted"
            style={{ opacity: safeStop === count - 1 || dragging ? 1 : 0, transition: reduced ? "none" : "opacity 150ms ease" }}>
            <span>{zh ? "每晚房价" : "Nightly rate"}</span>
            <strong className="text-sm text-ink">{price}</strong>
          </div>
        </div>
      </motion.div>

      <p id={`sheet-hint-${uid}`} className="sr-only">
        {zh
          ? "按住把手上下拖动切换档位，松手后吸附到最近一档。方向键可逐档切换，拖动中按 Escape 会回到起始档位。"
          : "Drag the handle up or down, then release to settle on the nearest stop. Arrow keys step through stops, and Escape returns to the starting stop while dragging."}
      </p>
    </div>
  );
}
