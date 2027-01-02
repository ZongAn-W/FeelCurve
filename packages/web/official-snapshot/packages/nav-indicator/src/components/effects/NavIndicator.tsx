"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type TransitionEvent,
} from "react";
import { NAV_INDICATOR } from "../../content/effects/nav-indicator/constants";

const EASE = NAV_INDICATOR.easing.css;
const [EASE_X1, EASE_Y1, EASE_X2, EASE_Y2] = NAV_INDICATOR.easing.points;

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curveX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const curveY = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    let t = x;
    for (let index = 0; index < 12; index += 1) {
      t = (low + high) / 2;
      if (curveX(t) < x) low = t;
      else high = t;
    }
    return curveY(t);
  };
}

const EASE_PROGRESS = cubicBezier(EASE_X1, EASE_Y1, EASE_X2, EASE_Y2);
const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3);
const easeInOutCubic = (value: number) =>
  value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;

/**
 * Custom properties own the resting geometry, so the bar never keeps a stale
 * inline pixel value after the transition ends. The animation itself overrides
 * `left` / `width` inline and then hands them back.
 */
const STYLES = `
.fc-nav-indicator-root {
  box-sizing: border-box;
}
.fc-nav-indicator-track {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${NAV_INDICATOR.nav.gap}px;
  padding: ${NAV_INDICATOR.nav.paddingY}px ${NAV_INDICATOR.nav.paddingX}px;
  position: relative;
  z-index: 1;
}
.fc-nav-indicator-tab {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: ${NAV_INDICATOR.nav.itemHeight}px;
  padding: 0 ${NAV_INDICATOR.nav.itemPaddingX}px;
  border: 0;
  border-radius: ${NAV_INDICATOR.nav.itemRadius}px;
  background: transparent;
  color: var(--demo-muted, ${NAV_INDICATOR.nav.idleColor});
  font-family: ${NAV_INDICATOR.nav.fontFamily};
  font-size: ${NAV_INDICATOR.nav.fontSize}px;
  font-weight: ${NAV_INDICATOR.nav.fontWeight};
  letter-spacing: ${NAV_INDICATOR.nav.letterSpacing};
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
.fc-nav-indicator-tab:hover {
  color: var(--demo-text, ${NAV_INDICATOR.nav.activeColor});
  background: var(--demo-panel, ${NAV_INDICATOR.nav.hoverBackground});
}
.fc-nav-indicator-tab[aria-selected="true"] {
  color: var(--demo-text, ${NAV_INDICATOR.nav.activeColor});
  background: var(--demo-green-soft, ${NAV_INDICATOR.nav.activeBackground});
}
.fc-nav-indicator-tab:focus-visible {
  outline: 2px solid var(--demo-green, ${NAV_INDICATOR.nav.focusColor});
  outline-offset: ${NAV_INDICATOR.nav.focusOffset}px;
}
.fc-nav-indicator-bar {
  left: var(--ni-left, 0px);
  width: var(--ni-width, 0px);
  top: var(--ni-top, 0px);
}
@media (prefers-reduced-motion: reduce) {
  .fc-nav-indicator-tab, .fc-nav-indicator-bar {
    transition: none !important;
  }
}
`;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export type NavIndicatorItem = { id: string; label: string };

export type NavIndicatorProps = {
  items?: NavIndicatorItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  duration?: number;
  thickness?: number;
  glow?: boolean;
  /** Stretch the leading edge ahead of the trailing edge during a move. */
  elastic?: boolean;
  ink?: boolean;
  ariaLabel?: string;
  panelId?: string;
  className?: string;
};

type Geometry = { left: number; width: number; top: number };

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export function NavIndicator({
  items = NAV_INDICATOR.items,
  value,
  defaultValue,
  onChange,
  duration = NAV_INDICATOR.defaults.duration,
  thickness = NAV_INDICATOR.defaults.thickness,
  glow = NAV_INDICATOR.defaults.glow,
  elastic = NAV_INDICATOR.defaults.elastic,
  ink = NAV_INDICATOR.defaults.ink,
  ariaLabel = "Sections",
  panelId,
  className,
}: NavIndicatorProps) {
  const baseId = useId();
  const [uncontrolled, setUncontrolled] = useState<string | null>(
    defaultValue ?? items[0]?.id ?? null,
  );
  const requested = value ?? uncontrolled ?? items[0]?.id ?? "";
  const active = items.some((item) => item.id === requested)
    ? requested
    : (items[0]?.id ?? "");

  const swipe = useRef<{ id: number; x: number } | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const target = ink && hovered ? hovered : active;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const geometryRef = useRef<Geometry>({ left: 0, width: 0, top: 0 });
  const activeRef = useRef(active);
  const lastActiveRef = useRef<string | null>(null);
  const animatingRef = useRef(false);
  const elasticFrameRef = useRef<number | null>(null);
  const firstMeasureRef = useRef(true);
  const reduced = usePrefersReducedMotion();

  const measure = useCallback((id: string): Geometry | null => {
    const item = itemRefs.current.get(id);
    if (!item) return null;
    return {
      left: ink ? item.offsetLeft + item.offsetWidth / 2 - thickness * 2 : item.offsetLeft,
      width: ink ? thickness * 4 : item.offsetWidth,
      top: item.offsetTop + item.offsetHeight - (ink ? thickness * 2 : 0),
    };
  }, [ink, thickness]);

  const isWrapped = useCallback((): boolean => {
    let rowTop: number | null = null;
    let wrapped = false;
    itemRefs.current.forEach((node) => {
      if (rowTop === null) {
        rowTop = node.offsetTop;
        return;
      }
      if (node.offsetTop !== rowTop) wrapped = true;
    });
    return wrapped;
  }, []);

  const cancelElastic = useCallback(() => {
    if (elasticFrameRef.current !== null) {
      cancelAnimationFrame(elasticFrameRef.current);
      elasticFrameRef.current = null;
    }
  }, []);

  /** park the bar on the measured geometry without animating and drop the inline values */
  const settle = useCallback((geometry: Geometry) => {
    cancelElastic();
    const bar = barRef.current;
    if (!bar) return;
    bar.style.setProperty("--ni-left", `${geometry.left}px`);
    bar.style.setProperty("--ni-width", `${geometry.width}px`);
    bar.style.setProperty("--ni-top", `${geometry.top}px`);
    bar.style.left = "";
    bar.style.width = "";
    bar.style.top = "";
    bar.style.transition = "";
    bar.style.transform = "";
    bar.style.clipPath = "";
    bar.style.transformOrigin = "";
    bar.style.willChange = "";
    geometryRef.current = geometry;
    animatingRef.current = false;
  }, [cancelElastic]);

  /**
   * Elastic move: both edges are interpolated from the current visual rect,
   * converted to track-local coordinates. The bar stays a fixed-width box at
   * left: 0 and is placed purely with translateX + scaleX each frame.
   */
  const startElastic = useCallback(
    (
      from: { left: number; width: number },
      to: Geometry,
      root: HTMLDivElement,
      bar: HTMLSpanElement,
      ms: number,
    ) => {
      const baseWidth = Math.max(1, to.width);
      bar.style.transition = "none";
      bar.style.setProperty("--ni-top", `${to.top}px`);
      bar.style.left = "0px";
      bar.style.width = `${baseWidth}px`;
      bar.style.transformOrigin = "left center";
      bar.style.willChange = "transform";

      const fromCenter = from.left + from.width / 2;
      const toCenter = to.left + to.width / 2;
      const distance = Math.abs(toCenter - fromCenter);
      const maxStretch = ink
        ? Math.min(elastic ? NAV_INDICATOR.ink.elasticLimit : NAV_INDICATOR.ink.limit, distance * NAV_INDICATOR.ink.ratio)
        : Math.min(NAV_INDICATOR.elasticMaxStretch, distance);
      const trackWidth = Math.max(root.clientWidth, to.left + to.width);
      const startedAt = performance.now();
      animatingRef.current = true;

      const paint = (left: number, width: number) => {
        // Interaction inspired by 夏夏的AI灵感 (MIT).
        // https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/37-nav-ink.js
        if (ink) {
          // Keep both ends round as the connecting neck thins.
          const r = baseWidth / 2;
          const end = width - r;
          const mid = width / 2;
          const pinch = Math.min(1.15 * r, (width - baseWidth) / 3);
          const path = [
            'M', r, 0, 'Q', mid, pinch, end, 0, 'A', r, r, 0, 0, 1, end, baseWidth,
            'Q', mid, baseWidth - pinch, r, baseWidth, 'A', r, r, 0, 0, 1, r, 0, 'Z',
          ].join(' ');
          bar.style.clipPath = 'path("' + path + '")';
          bar.style.width = width + 'px';
          bar.style.transform = 'translateX(' + left + 'px)';
          return;
        }
        bar.style.transform = `translateX(${left}px) scaleX(${Math.max(
          0.001,
          width / baseWidth,
        )})`;
      };
      paint(from.left, from.width);

      const tick = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - startedAt) / Math.max(1, ms)));
        if (progress >= 1) {
          elasticFrameRef.current = null;
          settle(to);
          return;
        }
        const eased = EASE_PROGRESS(progress);
        const center = fromCenter + (toCenter - fromCenter) * eased;
        const width = from.width + (to.width - from.width) * eased;
        const stretchUntil = NAV_INDICATOR.elasticStretchUntil;
        const envelope =
          progress <= stretchUntil
            ? easeOutCubic(progress / stretchUntil)
            : 1 - easeInOutCubic((progress - stretchUntil) / (1 - stretchUntil));
        const stretch = maxStretch * Math.max(0, envelope);
        let left = center - (width + stretch) / 2;
        let right = center + (width + stretch) / 2;
        // Never let the stretched bar escape the nav container.
        left = Math.max(0, left);
        right = Math.min(trackWidth, right);
        if (right - left < 0.5) {
          left = to.left;
          right = to.left + to.width;
        }
        paint(left, right - left);
        elasticFrameRef.current = requestAnimationFrame(tick);
      };
      elasticFrameRef.current = requestAnimationFrame(tick);
    },
    [settle, ink, elastic],
  );

  const itemsSignature = items.map((item) => `${item.id}:${item.label}`).join("|");

  useIsomorphicLayoutEffect(() => {
    const bar = barRef.current;
    const root = rootRef.current;
    const geometry = measure(target);
    activeRef.current = target;
    if (!bar || !root || !geometry) return;

    const first = firstMeasureRef.current;
    const selectionChanged = lastActiveRef.current !== target;
    firstMeasureRef.current = false;
    lastActiveRef.current = target;

    const moved =
      Math.abs(geometry.left - geometryRef.current.left) > 0.5 ||
      Math.abs(geometry.width - geometryRef.current.width) > 0.5;

    if (first || reduced || duration <= 0 || isWrapped()) {
      settle(geometry);
      return;
    }

    if (!selectionChanged) {
      // A duration / parameter change mid-flight must not restart or snap the
      // running motion. The old transition finishes on its own.
      if (animatingRef.current && !moved) return;
      settle(geometry);
      return;
    }

    if (!moved) {
      settle(geometry);
      return;
    }

    // All modes continue from the bar's real on-screen edges, including an
    // elastic transform or a half-finished CSS transition.
    const rootRect = root.getBoundingClientRect();
    const barRect = bar.getBoundingClientRect();
    // DOMRect values include the preview scale, offsetLeft/Width do not.
    const scale = rootRect.width / root.offsetWidth;
    if (!Number.isFinite(scale) || scale <= 0) {
      settle(geometry);
      return;
    }
    const visualFrom = {
      left: (barRect.left - rootRect.left) / scale - root.clientLeft,
      width: barRect.width / scale,
    };

    if (Math.abs(visualFrom.left - geometry.left) < 0.5 &&
        Math.abs(visualFrom.width - geometry.width) < 0.5) {
      settle(geometry);
      return;
    }

    if (elastic || ink) {
      cancelElastic();
      startElastic(visualFrom, geometry, root, bar, duration);
      geometryRef.current = geometry;
      return;
    }

    cancelElastic();
    bar.style.transform = "";
    bar.style.clipPath = "";
    bar.style.transformOrigin = "";
    bar.style.willChange = "";
    bar.style.transition = "none";
    bar.style.left = `${visualFrom.left}px`;
    bar.style.width = `${visualFrom.width}px`;
    bar.style.setProperty("--ni-top", `${geometry.top}px`);
    // flush the start position so the browser has a "from" value to animate from
    void bar.offsetWidth;
    bar.style.transition = `left ${duration}ms ${EASE}, width ${duration}ms ${EASE}`;
    bar.style.left = `${geometry.left}px`;
    bar.style.width = `${geometry.width}px`;
    geometryRef.current = geometry;
    animatingRef.current = true;
  }, [
    target,
    ink,
    duration,
    elastic,
    reduced,
    itemsSignature,
    measure,
    isWrapped,
    settle,
    cancelElastic,
    startElastic,
  ]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const remeasure = () => {
      const geometry = measure(activeRef.current);
      if (geometry) settle(geometry);
    };
    const observer = new ResizeObserver(remeasure);
    observer.observe(root);
    window.addEventListener("resize", remeasure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", remeasure);
    };
  }, [measure, settle]);

  // Web fonts arrive after first paint and change every item's width.
  useEffect(() => {
    let disposed = false;
    const fonts = document.fonts;
    if (!fonts) return;
    const remeasure = () => {
      const geometry = measure(activeRef.current);
      if (geometry) settle(geometry);
    };
    remeasure();
    void fonts.ready.then(() => { if (!disposed) remeasure(); });
    fonts.addEventListener("loadingdone", remeasure);
    return () => {
      disposed = true;
      fonts.removeEventListener("loadingdone", remeasure);
    };
  }, [measure, settle]);

  useEffect(() => cancelElastic, [cancelElastic]);

  const handleTransitionEnd = (event: TransitionEvent<HTMLSpanElement>) => {
    if (!animatingRef.current || elasticFrameRef.current !== null) return;
    if (event.propertyName !== "left" && event.propertyName !== "width") return;
    settle(geometryRef.current);
  };

  const select = (id: string) => {
    if (id === active) return;
    if (value === undefined) setUncontrolled(id);
    onChange?.(id);
  };

  function cancelSwipe() {
    swipe.current = null;
    setHovered(null);
  }

  useEffect(() => {
    if (!ink) {
      cancelSwipe();
      return;
    }
    window.addEventListener("blur", cancelSwipe);
    return () => window.removeEventListener("blur", cancelSwipe);
  }, [ink]);

  function swipeTarget(event: PointerEvent) {
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    return items.find(({ id }) => itemRefs.current.get(id) === hit)?.id ?? null;
  }

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (swipe.current) {
      cancelSwipe();
      if (event.key === "Escape") {
        itemRefs.current.get(active)?.focus({ preventScroll: true });
        return;
      }
    }
    const last = items.length - 1;
    let next = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = index === last ? 0 : index + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = index === 0 ? last : index - 1;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = last;
    } else {
      return;
    }
    if (next < 0) return;
    const nextItem = items[next];
    if (!nextItem) return;
    event.preventDefault();
    select(nextItem.id);
    itemRefs.current.get(nextItem.id)?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={rootRef}
      className={["fc-nav-indicator-root", className]
        .filter(Boolean)
        .join(" ")}
      style={{
        position: "relative",
        background: `var(--demo-inset, ${NAV_INDICATOR.nav.background})`,
        border: `1px solid var(--demo-border, ${NAV_INDICATOR.nav.borderColor})`,
        borderRadius: NAV_INDICATOR.nav.radius,
      }}
    >
      <style>{STYLES}</style>
      <div
        className="fc-nav-indicator-track"
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        style={ink ? { touchAction: "pan-y", userSelect: "none" } : undefined}
        onPointerDown={(event) => {
          if (!ink || !event.isPrimary || event.button !== 0 || swipe.current) return;
          swipe.current = { id: event.pointerId, x: event.clientX };
        }}
        onPointerMove={(event) => {
          if (swipe.current?.id !== event.pointerId) return;
          if (Math.abs(event.clientX - swipe.current.x) >= NAV_INDICATOR.ink.swipeThreshold) {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
              try {
                event.currentTarget.setPointerCapture(event.pointerId);
              } catch {
                cancelSwipe();
                return;
              }
            }
            setHovered(swipeTarget(event));
          } else setHovered(null);
        }}
        onPointerUp={(event) => {
          if (swipe.current?.id !== event.pointerId) return;
          const id = event.currentTarget.hasPointerCapture(event.pointerId) ? swipeTarget(event) : null;
          cancelSwipe();
          if (id) {
            select(id);
            itemRefs.current.get(id)?.focus({ preventScroll: true });
          }
        }}
        onPointerCancel={(event) => { if (event.pointerId === swipe.current?.id) cancelSwipe(); }}
        onLostPointerCapture={(event) => { if (event.pointerId === swipe.current?.id && event.target === event.currentTarget) cancelSwipe(); }}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) cancelSwipe(); }}
        onPointerLeave={(event) => { if (event.pointerId === swipe.current?.id && !event.currentTarget.hasPointerCapture(event.pointerId)) cancelSwipe(); }}
      >
        {items.map((item, index) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) itemRefs.current.set(item.id, node);
                else itemRefs.current.delete(item.id);
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              className="fc-nav-indicator-tab"
              style={ink ? { paddingInline: 8, flexGrow: 1 } : undefined}
              onClick={() => select(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <span
        ref={barRef}
        aria-hidden="true"
        data-nav-indicator="true"
        data-ink={ink || undefined}
        className="fc-nav-indicator-bar"
        onTransitionEnd={handleTransitionEnd}
        style={{
          position: "absolute",
          height: ink ? thickness * 4 : thickness,
          borderRadius: ink ? thickness * 2 : thickness,
          background: `var(--demo-green, ${NAV_INDICATOR.indicator.color})`,
          boxShadow: glow
            ? `0 0 ${NAV_INDICATOR.indicator.glowBlurNear}px var(--demo-glow, ${NAV_INDICATOR.indicator.glowNear}), 0 0 ${NAV_INDICATOR.indicator.glowBlurFar}px var(--demo-glow, ${NAV_INDICATOR.indicator.glowFar})`
            : "none",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />
    </div>
  );
}
