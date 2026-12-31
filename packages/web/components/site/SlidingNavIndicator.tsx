"use client";

import { useLayoutEffect, useRef } from "react";
import { NAV_INDICATOR } from "@/content/effects/nav-indicator/constants";
import styles from "./TopBar.module.css";

const { duration, thickness } = NAV_INDICATOR.defaults;

// Keep the real links and their native focus order. Only the underline moves.
export function SlidingNavIndicator() {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const bar = ref.current!;
    const nav = bar.parentElement!;
    const links = Array.from(nav.querySelectorAll("a"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let hovered: HTMLAnchorElement | null = null;
    let animation: Animation | undefined;
    let target: HTMLAnchorElement | null = null;

    function place(animate: boolean) {
      const focused = nav.querySelector<HTMLAnchorElement>("a:focus-visible");
      const current = nav.querySelector<HTMLAnchorElement>("a[aria-current]");
      const next = hovered ?? focused ?? current;
      if (animate && next === target) return;

      // Read the interpolated edges before canceling a previous move.
      const from = animate && target && !reduced.matches ? bar.getBoundingClientRect() : null;
      const box = next?.getBoundingClientRect();
      const track = nav.getBoundingClientRect();
      animation?.cancel();
      animation = undefined;
      if (!box?.width) {
        target = null;
        bar.style.opacity = "0";
        return;
      }
      target = next;
      const end = `translateX(${box.left - track.left}px)`;
      bar.style.width = `${box.width}px`;
      bar.style.transform = end;
      bar.style.opacity = "1";
      if (from?.width && typeof bar.animate === "function") {
        animation = bar.animate([
          { transform: `translateX(${from.left - track.left}px) scaleX(${from.width / box.width})` },
          { transform: end },
        ], { duration, easing: NAV_INDICATOR.easing.css });
      }
    }

    function preview(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      hovered = event.currentTarget as HTMLAnchorElement;
      place(true);
    }
    function restore() {
      hovered = null;
      place(true);
    }
    function focusOut(event: FocusEvent) {
      if (!nav.contains(event.relatedTarget as Node | null)) restore();
    }
    function align() {
      if (hovered && !hovered.offsetWidth) hovered = null;
      place(false);
    }

    const sizes = new ResizeObserver(align);
    const selection = new MutationObserver(() => place(true));
    selection.observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    for (const link of links) {
      sizes.observe(link);
      link.addEventListener("pointerenter", preview);
    }
    nav.addEventListener("pointerleave", restore);
    nav.addEventListener("pointercancel", restore);
    nav.addEventListener("focusin", restore);
    nav.addEventListener("focusout", focusOut);
    window.addEventListener("blur", restore);
    reduced.addEventListener("change", align);
    align();
    return () => {
      animation?.cancel();
      sizes.disconnect();
      selection.disconnect();
      for (const link of links) link.removeEventListener("pointerenter", preview);
      nav.removeEventListener("pointerleave", restore);
      nav.removeEventListener("pointercancel", restore);
      nav.removeEventListener("focusin", restore);
      nav.removeEventListener("focusout", focusOut);
      window.removeEventListener("blur", restore);
      reduced.removeEventListener("change", align);
    };
  }, []);

  return <span ref={ref} aria-hidden="true" data-topbar-indicator="" className={styles.navIndicator} style={{ height: thickness }} />;
}
