"use client";

import { useLayoutEffect, useRef } from "react";
import { NAV_INDICATOR } from "@/content/effects/nav-indicator/constants";
import styles from "./TopBar.module.css";

const { ink, elasticStretchUntil: split, indicator } = NAV_INDICATOR;
const duration = 500;
const diameter = 4 * NAV_INDICATOR.defaults.thickness;
const radius = diameter / 2;

function inkShape(width: number) {
  const end = width - radius;
  const mid = width / 2;
  const pinch = Math.min(1.15 * radius, (width - diameter) / 3);
  return `path("M ${radius} 0 Q ${mid} ${pinch} ${end} 0 A ${radius} ${radius} 0 0 1 ${end} ${diameter} Q ${mid} ${diameter - pinch} ${radius} ${diameter} A ${radius} ${radius} 0 0 1 ${radius} 0 Z")`;
}

// The links own navigation. A swipe only activates the link under the release.
export function SlidingNavIndicator() {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const bar = ref.current!;
    const nav = bar.parentElement!;
    const links = Array.from(nav.querySelectorAll("a"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let target: HTMLAnchorElement | null = null;
    let hovered: HTMLAnchorElement | null = null;
    let gesture: { id: number; x: number; dragging: boolean } | null = null;
    let blockClick = false;
    let frame: number | null = null;
    let resume: (() => void) | null = null;
    let disposed = false;

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      resume = null;
      bar.style.clipPath = "";
      bar.style.transform = "";
    }

    function current() {
      return nav.querySelector<HTMLAnchorElement>("a[aria-current]");
    }

    function place(next: HTMLAnchorElement | null, animate = true) {
      if (animate && target === next) {
        if (!gesture?.dragging) resume?.();
        return;
      }
      const track = nav.getBoundingClientRect();
      const box = next?.getBoundingClientRect();
      const from = animate && target && !reduced.matches ? bar.getBoundingClientRect() : null;
      stop();
      if (!box?.width) {
        target = null;
        bar.style.opacity = "0";
        return;
      }
      target = next;
      const center = box.left - track.left + box.width / 2;
      const left = center - radius;
      bar.style.left = `${left}px`;
      bar.style.top = `${box.bottom - track.top - radius}px`;
      bar.style.width = `${diameter}px`;
      bar.style.opacity = "1";
      if (!from?.width || Math.abs(from.top + radius - box.bottom) > 0.5 ||
          links.some(link => link.offsetWidth && link.offsetTop !== next!.offsetTop)) return;

      const start = from.left - track.left + from.width / 2;
      const distance = center - start;
      const peak = Math.min(ink.elasticLimit, Math.abs(distance) * ink.ratio);
      const initial = Math.max(0, from.width - diameter);
      if (Math.abs(distance) < 0.01 && initial < 0.01) return;
      let started = performance.now();

      function paint(t: number) {
        const grow = Math.min(1, t / split);
        const shrink = Math.max(0, (t - split) / (1 - split));
        const stretch = t <= split
          ? peak + (initial - peak) * (1 - grow) ** 3
          : peak * (1 - shrink * shrink * (3 - 2 * shrink));
        const width = diameter + stretch;
        const x = start + distance * (1 - (1 - t) ** 3);
        const edge = Math.max(0, Math.min(track.width - width, x - width / 2));
        bar.style.width = `${width}px`;
        bar.style.transform = `translateX(${edge - left}px)`;
        bar.style.clipPath = inkShape(width);
      }

      function tick(now: number) {
        frame = null;
        const t = Math.max(0, (now - started) / duration);
        if (gesture?.dragging && t >= split) {
          paint(split);
          resume = () => {
            resume = null;
            started = performance.now() - duration * split;
            frame = requestAnimationFrame(tick);
          };
        } else if (t >= 1) {
          stop();
          bar.style.width = `${diameter}px`;
        } else {
          paint(t);
          frame = requestAnimationFrame(tick);
        }
      }
      paint(0);
      frame = requestAnimationFrame(tick);
    }

    function focused() {
      return nav.querySelector<HTMLAnchorElement>("a:focus-visible");
    }
    function hit(event: PointerEvent) {
      const link = document.elementFromPoint(event.clientX, event.clientY)?.closest("a");
      return link && links.includes(link) ? link : null;
    }
    function release() {
      const active = gesture;
      gesture = null;
      if (active && nav.hasPointerCapture(active.id)) nav.releasePointerCapture(active.id);
    }
    function cancel() {
      if (gesture) blockClick = true;
      release();
      hovered = null;
      place(current());
    }
    function down(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || gesture) return;
      blockClick = false;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !hit(event)) return;
      gesture = { id: event.pointerId, x: event.clientX, dragging: false };
    }
    function move(event: PointerEvent) {
      if (!gesture) {
        if (event.pointerType === "touch" || event.buttons) return;
        const link = hit(event);
        if (link && link !== hovered) {
          hovered = link;
          place(link);
        }
        return;
      }
      if (gesture.id !== event.pointerId) return;
      if (!gesture.dragging) {
        if (Math.abs(event.clientX - gesture.x) < ink.swipeThreshold) return;
        try {
          nav.setPointerCapture(event.pointerId);
        } catch {
          cancel();
          return;
        }
        gesture.dragging = true;
        blockClick = true;
      }
      hovered = hit(event);
      place(hovered ?? current());
    }
    function up(event: PointerEvent) {
      if (gesture?.id !== event.pointerId) return;
      const dragging = gesture.dragging;
      const link = hit(event);
      release();
      if (!dragging) return;
      if (!link) return cancel();
      hovered = link;
      place(link);
      link.focus({ preventScroll: true });
      link.click();
    }
    function click(event: MouseEvent) {
      if (blockClick && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    function leave() {
      if (gesture?.dragging) return;
      if (gesture) return cancel();
      hovered = null;
      place(focused() ?? current());
    }
    function lost(event: PointerEvent) {
      if (event.target === nav && event.pointerId === gesture?.id) cancel();
    }
    function pointerCancel(event: PointerEvent) {
      if (event.pointerId === gesture?.id) cancel();
    }
    function preventDrag(event: DragEvent) {
      if (gesture) event.preventDefault();
    }
    function focusIn() {
      if (gesture || !focused()) return;
      hovered = null;
      place(focused());
    }
    function focusOut(event: FocusEvent) {
      if (!nav.contains(event.relatedTarget as Node | null)) cancel();
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape" && gesture) {
        cancel();
        current()?.focus({ preventScroll: true });
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const visible = links.filter(link => link.offsetWidth);
      const index = visible.findIndex(link => link === event.target);
      if (index < 0) return;
      const count = visible.length;
      const positions: Record<string, number> = {
        ArrowRight: (index + 1) % count,
        ArrowLeft: (index + count - 1) % count,
        Home: 0,
        End: count - 1,
      };
      const link = visible[positions[event.key]];
      if (!link) return;
      event.preventDefault();
      if (gesture) cancel();
      link.focus({ preventScroll: true });
    }
    function align() {
      if (hovered && !hovered.offsetWidth) hovered = null;
      place(hovered ?? focused() ?? current(), false);
    }

    const sizes = new ResizeObserver(align);
    sizes.observe(nav);
    for (const link of links) sizes.observe(link);
    const selection = new MutationObserver(() => {
      if (!gesture && !hovered) place(current());
    });
    selection.observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    const controller = new AbortController();
    const { signal } = controller;
    nav.addEventListener("pointerdown", down, { signal });
    nav.addEventListener("pointermove", move, { signal });
    nav.addEventListener("pointerup", up, { signal });
    nav.addEventListener("pointerleave", leave, { signal });
    nav.addEventListener("pointercancel", pointerCancel, { signal });
    nav.addEventListener("lostpointercapture", lost, { signal });
    nav.addEventListener("dragstart", preventDrag, { signal });
    nav.addEventListener("click", click, { capture: true, signal });
    nav.addEventListener("focusin", focusIn, { signal });
    nav.addEventListener("focusout", focusOut, { signal });
    window.addEventListener("keydown", key, { signal });
    window.addEventListener("blur", cancel, { signal });
    window.addEventListener("resize", align, { signal });
    reduced.addEventListener("change", align, { signal });
    document.fonts.addEventListener("loadingdone", align, { signal });
    void document.fonts.ready.then(() => { if (!disposed) align(); });
    align();
    return () => {
      disposed = true;
      controller.abort();
      release();
      stop();
      sizes.disconnect();
      selection.disconnect();
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-topbar-indicator=""
      className={styles.navIndicator}
      style={{
        height: diameter,
        ...{ "--nav-ink": indicator.color },
        boxShadow: `0 0 ${indicator.glowBlurNear}px ${indicator.glowNear}, 0 0 ${indicator.glowBlurFar}px ${indicator.glowFar}`,
      }}
    />
  );
}
