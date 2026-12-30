import { animate, cubicBezier } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import styles from "./EffectLibrary.module.css";

const glide = cubicBezier(0.22, 1, 0.36, 1);
const duration = 500;
const dockAt = 73;
const expandAt = 105;
const foldDuration = 260;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const phase = (time: number, start: number, end: number) =>
  glide(Math.max(0, Math.min(1, (time - start) / (end - start))));

// Read both layouts once. All positions are relative to the sticky toolbar
// or the grid, so scrolling during a transition doesn't pull them off course.
function rearrange(
  list: HTMLElement,
  grid: HTMLElement | null,
  sidebar: boolean,
  interrupt: (() => void) | undefined,
  onFinish: () => void,
) {
  const bar = list.querySelector<HTMLElement>(`.${styles.controls}`)!;
  const categories = Array.from(bar.querySelectorAll<HTMLElement>(`.${styles.categories} button`));
  const tools = Array.from(bar.querySelectorAll<HTMLElement>(`.${styles.tools} > *`));
  const controls = [...categories, ...tools];
  const cards = grid ? Array.from(grid.querySelectorAll<HTMLElement>(":scope > [data-effect-card]")) : [];
  const rect = (node: Element) => node.getBoundingClientRect();
  const before = controls.map(rect);
  const oldCards = cards.map(rect);
  const opacity = cards.map((card) => Number(card.style.opacity || 1));

  // Capture the actual in-flight positions before clearing any transforms.
  interrupt?.();
  list.toggleAttribute("data-folded", sidebar);
  list.dataset.libraryLayout = sidebar ? "sidebar" : "row";
  const target = rect(bar);
  const after = controls.map(rect);
  const newCards = cards.map(rect);
  const visible = cards.flatMap((card, i) => {
    const from = oldCards[i];
    const to = newCards[i];
    if (
      Math.min(from.top, to.top) > window.innerHeight + to.height ||
      Math.max(from.bottom, to.bottom) < -to.height
    ) return [];
    const wraps = (to.x - from.x) * (sidebar ? 1 : -1) < 0;
    return [{ card, from, to, wraps, alpha: opacity[i] }];
  });

  bar.style.height = target.height + "px";
  bar.dataset.moving = "";
  function draw(time: number) {
    // Separate the rows before bringing the pills together. A real width
    // keeps labels, counters, and the focused input at their natural scale.
    const vertical = sidebar ? phase(time, 0, 180) : phase(time, 235, duration);
    controls.forEach((control, i) => {
      const from = before[i];
      const to = after[i];
      const order = sidebar ? i : categories.length - 1 - i;
      const delay = i < categories.length ? order * 18 : 0;
      const horizontal = sidebar
        ? phase(time - delay, 64, duration - (categories.length - 1) * 18)
        : phase(time - delay, 0, 290);
      const x = mix(from.x, to.x, horizontal) - target.x;
      const y = mix(from.y, to.y, vertical) - target.y;
      control.style.width = mix(from.width, to.width, horizontal) + "px";
      control.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });

    const p = phase(time, 0, duration);
    for (const { card, from, to, wraps, alpha } of visible) {
      const scale = mix(from.width / to.width, 1, p);
      let x = (from.x - to.x) * (1 - p);
      let y = (from.y - to.y) * (1 - p);
      // Fade through the row break so previews don't slide over one another.
      if (wraps) {
        const leaving = p < 0.5;
        const offset = leaving ? p : p - 1;
        x = (leaving ? from.x - to.x : 0) + offset * to.width * (sidebar ? 1 : -1);
        y = (leaving ? from.y - to.y : 0) + offset * (newCards[0].y - oldCards[0].y);
        card.style.opacity = String((leaving ? alpha : 1) * (1 - 2 * p) ** 2);
      } else if (alpha !== 1) {
        card.style.opacity = String(mix(alpha, 1, p));
      }
      card.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    }
  }
  function finish() {
    delete bar.dataset.moving;
    bar.style.height = "";
    for (const control of controls) {
      control.style.width = "";
      control.style.transform = "";
    }
    for (const { card } of visible) {
      card.style.transform = "";
      card.style.opacity = "";
    }
  }
  draw(0);
  const playback = animate(0, duration, {
    duration: duration / 1000,
    ease: "linear",
    onUpdate: draw,
    onComplete: () => {
      finish();
      onFinish();
    },
  });
  return () => {
    playback.stop();
    finish();
  };
}

// Only the outer slot changes size. The nav keeps its full scroll range,
// so revealing names cannot trigger a scroll of the gallery.
function foldDirectories(list: HTMLElement, open: boolean, done: () => void) {
  const slots = Array.from(list.querySelectorAll<HTMLElement>("[data-directory-slot]"));
  const panels = slots.flatMap((slot) => {
    const height = slot.firstElementChild?.getBoundingClientRect().height ?? 0;
    if (!height) return [];
    const from = slot.getBoundingClientRect().height / height;
    const to = open && !slot.inert ? 1 : 0;
    return [{ slot, height, from, to }];
  });
  const distance = Math.max(0, ...panels.map(({ from, to }) => Math.abs(from - to)));
  if (!distance) {
    done();
    return;
  }
  const gap = parseFloat(getComputedStyle(panels[0].slot.parentElement!).rowGap);
  list.dataset.folding = open ? "opening" : "closing";
  const playback = animate(0, 1, {
    duration: foldDuration * distance / 1000,
    ease: cubicBezier(.4, 0, .2, 1),
    onUpdate(progress) {
      for (const { slot, height, from, to } of panels) {
        const fraction = mix(from, to, progress);
        slot.style.height = height * fraction + "px";
        slot.style.marginBottom = -gap * (1 - fraction) + "px";
      }
    },
    onComplete() {
      delete list.dataset.folding;
      done();
    },
  });
  return () => {
    playback.stop();
    delete list.dataset.folding;
  };
}

function collapseSlot(slot: HTMLElement) {
  slot.style.height = "0px";
  slot.style.marginBottom = "-" + getComputedStyle(slot.parentElement!).rowGap;
}

function resetDirectories(list: HTMLElement) {
  list.removeAttribute("data-folded");
  for (const slot of list.querySelectorAll<HTMLElement>("[data-directory-slot]")) {
    if (slot.inert) slot.remove();
    else {
      slot.style.height = "";
      slot.style.marginBottom = "";
    }
  }
}

export function useLibraryLayout(locale: string, group: string, mode: "library" | "workbench" = "library") {
  const listRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const previous = useRef<{ pill: HTMLElement; slot: HTMLElement; copy: HTMLElement; scroll: number } | null>(null);
  const fold = useRef<(() => void) | undefined>(undefined);
  const reduced = useReducedMotion();

  function prepareCategoryChange() {
    const list = listRef.current;
    if (reduced || list?.dataset.libraryLayout !== "sidebar") return;
    if (list.dataset.folding === "closing" || list.hasAttribute("data-folded")) return;
    const pill = list.querySelector<HTMLElement>(`.${styles.categories} > [aria-pressed="true"]`);
    const slot = pill?.nextElementSibling;
    if (!pill || !(slot instanceof HTMLElement) || !slot.matches("[data-directory-slot]") || !slot.firstElementChild?.clientHeight) return;
    // Preserve the outgoing view without mounting another set of live links,
    // scroll listeners, or analytics handlers.
    const copy = slot.cloneNode(true) as HTMLElement;
    copy.inert = true;
    copy.setAttribute("aria-hidden", "true");
    copy.querySelector("[data-effect-directory]")?.removeAttribute("data-effect-directory");
    copy.querySelectorAll("a").forEach((link) => {
      link.removeAttribute("href");
      link.removeAttribute("data-directory-link");
    });
    previous.current = { pill, slot, copy, scroll: slot.firstElementChild.scrollTop };
  }

  useLayoutEffect(() => {
    const outgoing = previous.current;
    previous.current = null;
    const list = listRef.current!;
    if (!outgoing || reduced || list.dataset.libraryLayout !== "sidebar" || list.dataset.folding === "closing" || list.hasAttribute("data-folded")) return;
    fold.current?.();
    const incoming = list.querySelector<HTMLElement>("[data-directory-slot]:not([inert])");
    if (incoming) {
      // Reversing a category switch can bring a still-closing panel back.
      const returning = incoming.nextElementSibling;
      if (returning instanceof HTMLElement && returning.inert) {
        incoming.style.cssText = returning.style.cssText;
        returning.remove();
      } else collapseSlot(incoming);
    }
    // URL updates can finish several frames after the click. Use the final
    // in-flight height, while preserving the names visible before filtering.
    outgoing.copy.style.cssText = outgoing.slot.style.cssText;
    outgoing.pill.after(outgoing.copy);
    outgoing.copy.firstElementChild!.scrollTop = outgoing.scroll;
    fold.current = foldDirectories(list, true, () => resetDirectories(list));
  }, [group, reduced]);

  useLayoutEffect(() => {
    const list = listRef.current!;
    if (mode === "workbench") {
      const reset = () => {
        fold.current?.();
        resetDirectories(list);
      };
      window.addEventListener("resize", reset);
      return () => {
        window.removeEventListener("resize", reset);
        reset();
      };
    }
    const media = window.matchMedia("(width > 1200px) and (height >= 480px)");
    let stop: (() => void) | undefined;

    function openDirectory() {
      const slot = list.querySelector<HTMLElement>("[data-directory-slot]");
      if (slot && list.hasAttribute("data-folded")) collapseSlot(slot);
      list.removeAttribute("data-folded");
      fold.current = foldDirectories(list, true, () => resetDirectories(list));
    }

    function moveControls(sidebar: boolean) {
      stop = rearrange(list, gridRef.current, sidebar, stop, () => {
        stop = undefined;
        if (sidebar) openDirectory();
      });
    }

    function measure(animate: boolean) {
      const sidebar = list.dataset.libraryLayout === "sidebar";
      // The list's normal-flow origin stays put even when its toolbar sticks.
      const top = media.matches ? list.getBoundingClientRect().top : Infinity;
      const closing = list.dataset.folding === "closing";
      const next = sidebar && !closing ? top < expandAt : top <= dockAt;
      if (!animate || reduced) {
        if (animate && sidebar === next) return;
        stop?.();
        stop = undefined;
        fold.current?.();
        resetDirectories(list);
        list.dataset.libraryLayout = next ? "sidebar" : "row";
        return;
      }
      if (next === (sidebar && !closing)) return;
      fold.current?.();
      if (closing) openDirectory();
      else if (next || stop) moveControls(next);
      else fold.current = foldDirectories(list, false, () => {
        list.setAttribute("data-folded", "");
        moveControls(false);
        resetDirectories(list);
      });
    }
    const onScroll = () => measure(true);
    const onResize = () => measure(false);
    onResize();
    const saved = window.history.state?.effectDirectory;
    if (saved) {
      // Restore only after three columns are in flow. Browser back can
      // otherwise clamp the offset to the shorter four-column document.
      if (media.matches && saved.width === window.innerWidth) {
        list.dataset.libraryLayout = "sidebar";
        window.scrollTo({ top: saved.y, behavior: "instant" });
      }
      const state = { ...window.history.state };
      delete state.effectDirectory;
      window.history.replaceState(state, "");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      stop?.();
      fold.current?.();
      resetDirectories(list);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced, locale, mode]);

  function showFirstResult() {
    const list = listRef.current;
    if (!list) return;
    const threshold = list.dataset.libraryLayout === "sidebar" ? dockAt : 0;
    if (list.getBoundingClientRect().top < threshold) {
      list.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  return { listRef, gridRef, showFirstResult, prepareCategoryChange };
}
