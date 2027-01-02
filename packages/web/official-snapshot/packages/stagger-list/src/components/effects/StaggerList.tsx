"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { STAGGER_LIST } from "../../content/effects/stagger-list/constants";

/**
 * One keyframe set for every row. The offset, duration and easing come from
 * CSS variables so a single <style> block covers every configured value.
 */
const STYLES = `@keyframes stagger-list-in {
  from {
    opacity: 0;
    transform: translateY(var(--stagger-rise, ${STAGGER_LIST.defaults.rise}px));
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.stagger-list-item--animate {
  opacity: 0;
  animation: stagger-list-in var(--stagger-duration, ${STAGGER_LIST.defaults.duration}ms) ${STAGGER_LIST.easing} both;
}

@media (prefers-reduced-motion: reduce) {
  .stagger-list-item--animate {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}`;

/** A single row; `id` must be stable so reordering keeps the same React node. */
export type StaggerListItem = {
  id: string;
  title: string;
  meta?: string;
};

export type StaggerListProps = {
  items: StaggerListItem[];
  /** Delay between two adjacent rows, in ms. */
  stagger?: number;
  /** Duration of one row's fade-up, in ms. */
  duration?: number;
  /** Initial upward offset of a row, in px. */
  rise?: number;
  /** Index after which the delay stops growing, so long lists stay snappy. */
  cap?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible name of the list. */
  label?: string;
  /** When false rows render in their final state (preview waiting / hidden). */
  animate?: boolean;
  /** Animate rows added after mount. Reordering or editing copy never replays existing rows. */
  animateAdded?: boolean;
};

type CSSVarStyle = CSSProperties & Record<`--${string}`, string>;

/**
 * Pure helper: `delay = min(index, max) * step`.
 *
 * Returns a style object ready for a row's `style` prop, e.g.
 * `staggerStyle(3, 30, 8)` -> `{ animationDelay: "90ms" }`.
 */
export function staggerStyle(
  index: number,
  step: number = STAGGER_LIST.staggerStyle.step,
  max: number = STAGGER_LIST.staggerStyle.max,
): CSSProperties {
  const safeIndex = Math.max(0, Math.floor(Number.isFinite(index) ? index : 0));
  const safeStep = Math.max(0, Number.isFinite(step) ? step : 0);
  const safeMax = Math.max(0, Math.floor(Number.isFinite(max) ? max : 0));
  return { animationDelay: `${Math.min(safeIndex, safeMax) * safeStep}ms` };
}

export type StaggerEntranceState = {
  knownIds: string[];
  orders: Map<string, number>;
};

export function createStaggerEntrance(
  ids: string[],
  animate: boolean,
): StaggerEntranceState {
  return {
    knownIds: ids,
    orders: animate
      ? new Map(ids.map((id, index) => [id, index] as const))
      : new Map(),
  };
}

export function updateStaggerEntrance(
  previous: StaggerEntranceState,
  ids: string[],
  animate: boolean,
  animateAdded: boolean,
): StaggerEntranceState {
  if (!animate) return createStaggerEntrance(ids, false);
  const known = new Set(previous.knownIds);
  const present = new Set(ids);
  const orders = new Map<string, number>();
  for (const [id, order] of previous.orders) {
    if (present.has(id)) orders.set(id, order);
  }
  if (animateAdded) {
    let addedOrder = 0;
    for (const id of ids) {
      if (!known.has(id)) orders.set(id, addedOrder++);
    }
  }
  return { knownIds: ids, orders };
}

export function StaggerList({
  items,
  stagger = STAGGER_LIST.defaults.stagger,
  duration = STAGGER_LIST.defaults.duration,
  rise = STAGGER_LIST.defaults.rise,
  cap = STAGGER_LIST.defaults.cap,
  className,
  style,
  label,
  animate = true,
  animateAdded = STAGGER_LIST.defaults.animateAdded,
}: StaggerListProps) {
  const ids = items.map((item) => item.id);
  const listRef = useRef<HTMLUListElement>(null);
  const [entrance, setEntrance] = useState<StaggerEntranceState>(() =>
    createStaggerEntrance(ids, animate),
  );

  const sameIds =
    ids.length === entrance.knownIds.length &&
    ids.every((id, index) => id === entrance.knownIds[index]);

  if (!sameIds) {
    setEntrance((previous) =>
      updateStaggerEntrance(previous, ids, animate, animateAdded),
    );
  }

  // Reduced motion: drop the animation classes and inline delays as well; the
  // media query already removes the keyframes, so rows stay visible on paint.
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const clear = () => {
      if (animate && !media.matches) return;
      setEntrance((previous) =>
        previous.orders.size ? { ...previous, orders: new Map() } : previous,
      );
    };
    clear();
    media.addEventListener("change", clear);
    return () => media.removeEventListener("change", clear);
  }, [animate, entrance.knownIds]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const clearRow = (id: string) => {
      setEntrance((previous) => {
        if (!previous.orders.has(id)) return previous;
        const orders = new Map(previous.orders);
        orders.delete(id);
        return { ...previous, orders };
      });
    };
    const settle = (event: Event) => {
      const target = event.target;
      if ((event as AnimationEvent).animationName !== "stagger-list-in") return;
      if (!(target instanceof HTMLElement) || target.parentElement !== list) {
        return;
      }
      const id = target.dataset.staggerId;
      if (id) clearRow(id);
    };
    list.addEventListener("animationend", settle);
    list.addEventListener("animationcancel", settle);
    return () => {
      list.removeEventListener("animationend", settle);
      list.removeEventListener("animationcancel", settle);
    };
  }, []);

  const vars: CSSVarStyle = {
    "--stagger-rise": `${rise}px`,
    "--stagger-duration": `${duration}ms`,
  };

  return (
    <ul
      ref={listRef}
      aria-label={label}
      className={`flex list-none flex-col ${className ?? ""}`}
      style={{ ...vars, gap: STAGGER_LIST.list.gap, ...style }}
    >
      <style>{STYLES}</style>
      {items.map((item, index) => {
        const entranceOrder = entrance.orders.get(item.id);
        const entering = animate && entranceOrder !== undefined;
        return (
          <li
            key={item.id}
            data-stagger-index={index}
            data-stagger-id={item.id}
            data-stagger-played={entering ? "false" : "true"}
            data-stagger-order={entering ? entranceOrder : undefined}
            className={`stagger-list-item demoSurface flex items-center justify-between gap-3 border border-white/[0.08] bg-[#12151a] stage-light:border-line stage-light:bg-surface ${
              entering ? "stagger-list-item--animate" : ""
            }`}
            style={{
              borderRadius: STAGGER_LIST.list.radius,
              paddingInline: STAGGER_LIST.list.paddingX,
              paddingBlock: STAGGER_LIST.list.paddingY,
              ...(entering
                ? staggerStyle(entranceOrder, stagger, cap)
                : {}),
            }}
          >
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c9f45a] stage-light:bg-lime-700"
            />
            <span
              className="truncate text-[#edeef0] stage-light:text-ink"
              style={{ fontSize: STAGGER_LIST.list.titleSize }}
            >
              {item.title}
            </span>
          </span>
          {item.meta ? (
            <span
              className="shrink-0 font-mono text-[#6a6d74] stage-light:text-muted"
              style={{ fontSize: STAGGER_LIST.list.metaSize }}
            >
              {item.meta}
            </span>
          ) : null}
          </li>
        );
      })}
    </ul>
  );
}
