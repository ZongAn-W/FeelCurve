"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";
import {
  clampRange,
  moveArrayItem,
  recentVelocity,
  type MotionSample,
} from "./interaction-math";

type Props = {
  zh: boolean;
  itemCount: number;
  gap: number;
  returnMs: number;
  compact?: boolean;
};

type DragView = { item: number; from: number; to: number; offset: number };
type DragSession = {
  pointerId: number;
  item: number;
  from: number;
  to: number;
  offset: number;
  startY: number;
  samples: MotionSample[];
};

const TRACKS = [
  {
    zh: "晨间咖啡",
    en: "Morning coffee",
    zhSub: "轻爵士 · 3 首",
    enSub: "Light jazz · 3 tracks",
    time: "08:12",
    colors: ["#f59e0b", "#fb7185"],
  },
  {
    zh: "沿海公路",
    en: "Coastal highway",
    zhSub: "独立摇滚 · 4 首",
    enSub: "Indie rock · 4 tracks",
    time: "12:40",
    colors: ["#38bdf8", "#6366f1"],
  },
  {
    zh: "午后书店",
    en: "Bookstore",
    zhSub: "原声钢琴 · 5 首",
    enSub: "Acoustic piano · 5 tracks",
    time: "15:26",
    colors: ["#fbbf24", "#a16207"],
  },
  {
    zh: "街角晚风",
    en: "Corner breeze",
    zhSub: "City pop · 3 首",
    enSub: "City pop · 3 tracks",
    time: "09:54",
    colors: ["#fb7185", "#8b5cf6"],
  },
  {
    zh: "屋顶星光",
    en: "Rooftop stars",
    zhSub: "环境电子 · 4 首",
    enSub: "Ambient electronics · 4 tracks",
    time: "14:08",
    colors: ["#818cf8", "#22d3ee"],
  },
  {
    zh: "周末远行",
    en: "Weekend escape",
    zhSub: "民谣合集 · 5 首",
    enSub: "Folk picks · 5 tracks",
    time: "17:32",
    colors: ["#34d399", "#0f766e"],
  },
];

export function ReorderList({ zh, itemCount, gap, returnMs, compact = false }: Props) {
  const reduced = useReducedMotion();
  const count = clamp(Math.round(itemCount), 1, TRACKS.length);
  const safeGap = Math.max(0, Math.round(gap));
  const duration = Math.max(0, Math.round(returnMs));
  const initialOrder = () => Array.from({ length: count }, (_, index) => index);

  const [order, setOrder] = useState<number[]>(initialOrder);
  const orderRef = useRef(order);
  const [active, setActive] = useState<number | null>(null);
  const [drag, setDrag] = useState<DragView | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const [glide, setGlide] = useState<{ item: number; offset: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const frames = useRef<number[]>([]);
  const settleTimer = useRef<number | null>(null);

  const available = compact ? 198 : 304;
  const rowCap = compact ? 38 : 54;
  const rowHeight = Math.max(
    16,
    Math.min(
      rowCap,
      Math.floor((available - (count - 1) * safeGap) / count),
    ),
  );
  const step = rowHeight + safeGap;
  const arenaHeight = count * rowHeight + (count - 1) * safeGap;

  const clearAnimations = () => {
    frames.current.forEach((frame) => cancelAnimationFrame(frame));
    frames.current = [];
    if (settleTimer.current !== null) {
      window.clearTimeout(settleTimer.current);
      settleTimer.current = null;
    }
  };

  useEffect(
    () => () => {
      clearAnimations();
      dragRef.current = null;
    },
    [],
  );

  const commitOrder = (next: number[]) => {
    orderRef.current = next;
    setOrder(next);
  };

  useEffect(() => {
    clearAnimations();
    dragRef.current = null;
    setDrag(null);
    setActive(null);
    setGlide(null);
    setAnnouncement("");
    commitOrder(Array.from({ length: count }, (_, index) => index));
    // Only a change in the number of rows should reset the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const startGlide = (item: number, offset: number) => {
    if (reduced || duration === 0) {
      setGlide(null);
      return;
    }
    setGlide({ item, offset });
    const first = requestAnimationFrame(() => {
      const second = requestAnimationFrame(() => {
        setGlide({ item, offset: 0 });
        settleTimer.current = window.setTimeout(() => {
          setGlide(null);
          settleTimer.current = null;
        }, duration + 70);
      });
      frames.current.push(second);
    });
    frames.current.push(first);
  };

  const announcePosition = (item: number, position: number, returned = false) => {
    const label = TRACKS[item][zh ? "zh" : "en"];
    if (returned) {
      setAnnouncement(
        zh
          ? `${label} 已回到第 ${position + 1} 位，共 ${count} 位`
          : `${label} returned to position ${position + 1} of ${count}`,
      );
      return;
    }
    setAnnouncement(
      zh
        ? `${label} 已移到第 ${position + 1} 位，共 ${count} 位`
        : `${label} moved to position ${position + 1} of ${count}`,
    );
  };

  const applyKeyboardMove = (item: number, from: number, to: number) => {
    if (to === from) return;
    clearAnimations();
    const previous = orderRef.current;
    const next = moveArrayItem(previous, from, to);
    const previousPositions = new Map(previous.map((id, index) => [id, index]));
    const shifts: Record<number, number> = {};
    next.forEach((id, index) => {
      const oldIndex = previousPositions.get(id) ?? index;
      if (oldIndex !== index) shifts[id] = (oldIndex - index) * step;
    });
    dragRef.current = null;
    setDrag(null);
    setActive(null);
    commitOrder(next);
    if (!reduced) {
      setGlide(null);
      // FLIP the rows that changed slots without remounting them.
      const oldGlides = { ...shifts };
      setFlipping(oldGlides);
    }
    announcePosition(item, to);
  };

  const [flipping, setFlipping] = useState<Record<number, number> | null>(null);

  useEffect(() => {
    if (!flipping) return;
    const first = requestAnimationFrame(() => {
      const second = requestAnimationFrame(() => {
        setFlipping(null);
      });
      frames.current.push(second);
    });
    frames.current.push(first);
    return () => {
      cancelAnimationFrame(first);
    };
  }, [flipping]);

  const cancelDrag = () => {
    const session = dragRef.current;
    if (!session) return;
    dragRef.current = null;
    const wasPreviewing = session.to !== session.from;
    setDrag(null);
    setActive(null);
    startGlide(session.item, session.offset);
    if (!wasPreviewing) {
      announcePosition(session.item, orderRef.current.indexOf(session.item), true);
    }
  };

  const finishDrag = () => {
    const session = dragRef.current;
    if (!session) return;
    dragRef.current = null;
    const velocity = recentVelocity(session.samples, 90, 2.2);
    const projected = session.offset + velocity * 72;
    const target = clampRange(
      session.from + Math.round(projected / step),
      0,
      count - 1,
    );
    const next = moveArrayItem(orderRef.current, session.from, target);
    const residual = session.offset - (target - session.from) * step;
    setDrag(null);
    setActive(null);
    commitOrder(next);
    startGlide(session.item, residual);
    announcePosition(session.item, target);
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    item: number,
    position: number,
  ) => {
    if (event.key === "Escape" && dragRef.current) {
      event.preventDefault();
      cancelDrag();
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const next = clamp(position + (event.key === "ArrowUp" ? -1 : 1), 0, count - 1);
    applyKeyboardMove(item, position, next);
  };

  return (
    <div
      role="group"
      aria-label={zh ? "拖拽排序歌单" : "Reorder a playlist"}
      className="w-full select-none"
    >
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
      <div className="relative w-full" style={{ height: arenaHeight }}>
        {order.map((item, position) => {
          const track = TRACKS[item];
          const isDragging = drag?.item === item;
          const isActive = active === item;
          const dense = compact || rowHeight < 32;
          const tiny = rowHeight < 28;
          const cover = clamp(rowHeight - (tiny ? 6 : 12), 12, compact ? 32 : 42);
          const handleSize = clamp(rowHeight - 8, 16, 30);
          let y = position * step;
          let shifting = false;
          if (drag) {
            if (isDragging) {
              y = drag.from * step + drag.offset;
            } else if (drag.to > drag.from && position > drag.from && position <= drag.to) {
              y -= step;
              shifting = true;
            } else if (drag.to < drag.from && position >= drag.to && position < drag.from) {
              y += step;
              shifting = true;
            }
          } else if (glide?.item === item) {
            y = position * step + glide.offset;
          } else if (flipping && flipping[item] !== undefined) {
            y = position * step + flipping[item];
          }
          const scale = isDragging && !reduced ? 1.032 : 1;
          const transition =
            reduced || isDragging
              ? "none"
              : `transform ${duration}ms cubic-bezier(.2,.86,.24,1), box-shadow ${duration}ms ease, border-color ${duration}ms ease, background-color ${duration}ms ease`;

          return (
            <div
              key={item}
              data-track={item}
              className={`absolute inset-x-0 top-0 flex items-center border ${
                tiny ? "rounded-md" : "rounded-[11px]"
              }`}
              style={{
                height: rowHeight,
                transform: `translate3d(0, ${y}px, 0) scale(${scale})`,
                transition,
                zIndex: isDragging ? 30 : shifting ? 10 : 1,
                paddingInline: tiny ? 6 : dense ? 8 : 10,
                gap: tiny ? 6 : dense ? 8 : 10,
                borderColor: isActive || isDragging
                  ? "color-mix(in srgb, #30b6a2 65%, transparent)"
                  : "transparent",
                background: isActive || isDragging
                  ? "linear-gradient(180deg, color-mix(in srgb, var(--color-surface-2) 88%, #30b6a2 12%), var(--color-surface-2))"
                  : "color-mix(in srgb, var(--color-ink) 5%, var(--color-surface))",
                boxShadow: isDragging
                  ? "0 14px 26px -12px rgba(49, 46, 129, 0.55), 0 2px 4px rgba(0,0,0,0.08)"
                  : isActive
                    ? "0 8px 18px -12px rgba(49, 46, 129, 0.35)"
                    : "none",
              }}
            >
              <span
                aria-hidden
                className="relative grid shrink-0 place-items-center overflow-hidden rounded-[7px] text-white"
                style={{
                  width: cover,
                  height: cover,
                  background: `linear-gradient(135deg, ${track.colors[0]}, ${track.colors[1]})`,
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)",
                }}
              >
                <svg viewBox="0 0 32 32" className="size-full">
                  {item === 0 ? (
                    <>
                      <circle cx="18" cy="18" r="11" fill="#713731" />
                      <circle cx="15" cy="16" r="11" fill="#ffe6bc" />
                      <path d="M12 12H6a4 4 0 0 0 0 8h6" stroke="#fff" strokeWidth="2" fill="none" />
                      <circle cx="16" cy="16" r="8" stroke="white" strokeWidth="2" fill="#783e2c" />
                      <path d="M16 21Q5 9 16 14Q27 9 16 21Z" fill="#ffe8bb" />
                    </>
                  ) : item === 2 ? (
                    <g transform="rotate(-18 16 16)">
                      <path d="M0 6h32v22H0Z" fill="#673021"/>
                      <path d="M0 10h29M3 17h31M0 24h26" stroke="#ffefcb" strokeWidth="4"/>
                      <path d="M6 8v4m16 3v4M8 22v4" stroke="#c86043" strokeWidth="4"/>
                    </g>
                  ) : item === 3 ? (
                    <>
                      <circle cx="11" cy="12" r="7" fill="#ffce93"/>
                      <path fill="#63367f" d="M0 19h6v-4h5v7h5V10h6v5h6v17H0Z"/>
                      <path fill="#281944" d="M0 12h5v10h4v-4h6v6h6V13h5V6h6v26H0Z"/>
                      <path stroke="#ffc697" strokeWidth="2" strokeDasharray="2 2" d="M3 15v6m9 0v7m12-12v10m5-16v14"/>
                    </>
                  ) : (
                    <>
                      <circle cx={item === 1 ? 22 : 12} cy="11" r="6" fill="#ffefba"/>
                      <path d="M0 22 12 12 20 17 32 10V32H0Z" fill="#282458" opacity=".65"/>
                      <path d="M0 18Q14 26 32 16V32H0Z" fill="#131f39"/>
                      <path d="M20 20Q9 24 18 26T16 34" fill="none" stroke="#ffde99" strokeWidth="2"/>
                    </>
                  )}
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate font-medium text-ink ${
                    tiny ? "text-[9.5px]" : dense ? "text-xs" : "text-sm"
                  }`}
                >
                  {track[zh ? "zh" : "en"]}
                </span>
                {!dense && rowHeight >= 42 && (
                  <span className="mt-0.5 block truncate text-[11px] text-muted">
                    {track[zh ? "zhSub" : "enSub"]}
                  </span>
                )}
              </span>
              {!tiny && (
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
                  {track.time}
                </span>
              )}
              <button
                type="button"
                aria-label={
                  zh
                    ? `拖动排序 ${track.zh}，当前第 ${position + 1} 位，共 ${count} 位。按方向键上移或下移。`
                    : `Reorder ${track.en}, position ${position + 1} of ${count}. Press the up or down arrow key to move it.`
                }
                aria-roledescription={zh ? "拖拽排序把手" : "Reorder handle"}
                className={`grid shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink active:cursor-grabbing ${focusRing}`}
                style={{ width: clamp(handleSize + 4, 22, 32), height: handleSize }}
                onPointerDown={(event) => {
                  if (event.pointerType === "mouse" && event.button !== 0) return;
                  clearAnimations();
                  setFlipping(null);
                  setGlide(null);
                  const session: DragSession = {
                    pointerId: event.pointerId,
                    item,
                    from: position,
                    to: position,
                    offset: 0,
                    startY: event.clientY,
                    samples: [
                      { value: 0, time: event.timeStamp || performance.now() },
                    ],
                  };
                  dragRef.current = session;
                  setDrag({ item, from: position, to: position, offset: 0 });
                  setActive(item);
                  event.currentTarget.setPointerCapture(event.pointerId);
                  event.currentTarget.focus({ preventScroll: true });
                }}
                onPointerMove={(event) => {
                  const session = dragRef.current;
                  if (!session || session.pointerId !== event.pointerId) return;
                  const rawOffset = event.clientY - session.startY;
                  const offset = clamp(
                    rawOffset,
                    -session.from * step,
                    (count - 1 - session.from) * step,
                  );
                  const target = clampRange(
                    session.from + Math.round(offset / step),
                    0,
                    count - 1,
                  );
                  session.offset = offset;
                  session.to = target;
                  session.samples.push({
                    value: offset,
                    time: event.timeStamp || performance.now(),
                  });
                  if (session.samples.length > 10) session.samples.shift();
                  setDrag({
                    item: session.item,
                    from: session.from,
                    to: target,
                    offset,
                  });
                }}
                onPointerUp={(event) => {
                  const session = dragRef.current;
                  if (!session || session.pointerId !== event.pointerId) return;
                  session.samples.push({
                    value: session.offset,
                    time: event.timeStamp || performance.now(),
                  });
                  if (session.samples.length > 10) session.samples.shift();
                  finishDrag();
                }}
                onPointerCancel={(event) => {
                  if (dragRef.current?.pointerId === event.pointerId) cancelDrag();
                }}
                onLostPointerCapture={(event) => {
                  if (dragRef.current?.pointerId === event.pointerId) cancelDrag();
                }}
                onBlur={() => {
                  if (dragRef.current) cancelDrag();
                }}
                onKeyDown={(event) => handleKeyDown(event, item, position)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                  {[3, 8, 13].map((cy) => (
                    <g key={cy}><circle cx="5.5" cy={cy} r="1.4" /><circle cx="10.5" cy={cy} r="1.4" /></g>
                  ))}
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
