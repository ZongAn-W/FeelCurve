import { animate as motionAnimate, cubicBezier } from "motion/react";
import { useLayoutEffect, useRef, type RefObject } from "react";
import {
  saveLibraryVisit, takeLibraryReturn, takeLibraryVisit,
  type CatalogFilters, type LibraryReturn, type LibraryVisit,
} from "./catalogNavigation";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { announceScrollPosition } from "@/lib/scroll-state";
import styles from "./EffectLibrary.module.css";

const glide = cubicBezier(0.22, 1, 0.36, 1);
const glideCss = "cubic-bezier(0.22, 1, 0.36, 1)";
const duration = 420;
const dockAt = 73;
const expandAt = 105;
const desktop = "(width > 1200px) and (height >= 480px)";
const foldDuration = 220;
const toolbarFade = 230;
const directoryReveal = 280;
const previewRestore = 140;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  bottom: number;
};

type FrozenPreview = {
  preview: HTMLElement;
  placeholder: HTMLElement;
  paused: Animation[];
};

let previewFreezeSequence = 0;

// Put the layout state on the elements that react to it. Toggling an
// attribute on the list made the browser recalculate styles for every card.
function syncLayout(list: HTMLElement, grid: HTMLElement | null, sidebar: boolean) {
  list.dataset.libraryLayout = sidebar ? "sidebar" : "row";
  list.classList.toggle(styles.sidebarList, sidebar);
  const bar = list.querySelector<HTMLElement>(`.${styles.controls}`);
  bar?.classList.toggle(styles.sidebarControls, sidebar);
  bar?.toggleAttribute("data-folded", list.hasAttribute("data-folded"));
  if (grid) {
    grid.classList.toggle(styles.sidebarGrid, sidebar);
    grid.parentElement?.classList.toggle(styles.sidebarResults, sidebar);
  }
}

// Repaint the old toolbar on its own layer while the real toolbar fades in at
// its final size. Animating widths made every frame lay out the toolbar.
function cloneToolbar(bar: HTMLElement, rect: DOMRect) {
  const clone = bar.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-moving");
  clone.removeAttribute("data-folded");
  clone.removeAttribute("id");
  clone.querySelector("[data-directory-slot]")?.remove();
  clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
  clone.querySelectorAll("[for]").forEach((node) => node.removeAttribute("for"));
  clone.setAttribute("aria-hidden", "true");
  clone.inert = true;
  clone.style.position = "fixed";
  clone.style.top = rect.top + "px";
  clone.style.left = rect.left + "px";
  clone.style.width = rect.width + "px";
  clone.style.height = "auto";
  clone.style.maxHeight = "none";
  clone.style.margin = "0";
  clone.style.zIndex = "80";
  clone.style.pointerEvents = "none";
  clone.style.opacity = "1";
  clone.style.visibility = "visible";
  document.body.appendChild(clone);
  return clone;
}

function cardFrames(
  from: Box,
  to: Box,
  wraps: boolean,
  alpha: number,
  sidebar: boolean,
  rowDelta: number,
): Keyframe[] {
  const frames: Keyframe[] = [];
  const steps = 20;
  for (let index = 0; index <= steps; index++) {
    const t = index / steps;
    const p = glide(t);
    let x: number;
    let y: number;
    let opacity: number | undefined;
    if (wraps) {
      const leaving = p < 0.5;
      const offset = leaving ? p : p - 1;
      x = (leaving ? from.x - to.x : 0) + offset * to.width * (sidebar ? 1 : -1);
      y = (leaving ? from.y - to.y : 0) + offset * rowDelta;
      opacity = (leaving ? alpha : 1) * (1 - 2 * p) ** 2;
    } else {
      x = (from.x - to.x) * (1 - p);
      y = (from.y - to.y) * (1 - p);
      if (alpha !== 1) opacity = mix(alpha, 1, p);
    }
    const frame: Keyframe = {
      offset: t,
      transform: `translate3d(${x}px, ${y}px, 0)`,
    };
    if (opacity !== undefined) frame.opacity = String(opacity);
    frames.push(frame);
  }
  return frames;
}

// A small labeled card replaces expensive live demos only while the gallery
// changes layout. The live DOM stays intact but out of layout and paint, so a
// canvas, blur filter or WebGL scene is not rasterized at a new card width.
function freezePreviews(cards: HTMLElement[], frozen: FrozenPreview[]) {
  const previews: HTMLElement[] = [];
  for (const card of cards) {
    const preview = card.querySelector<HTMLElement>(`.${styles.preview}`);
    if (!preview || preview.dataset.previewFrozen !== undefined) continue;
    previews.push(preview);
  }
  if (!previews.length) return;
  const byPreview = new Map<HTMLElement, Animation[]>(previews.map((preview) => [preview, []]));
  // Read the animation list once. Asking each preview separately flushes
  // styles after every placeholder is appended.
  for (const animation of document.getAnimations()) {
    if (animation.playState !== "running") continue;
    const target = (animation.effect as KeyframeEffect | null)?.target;
    if (target instanceof HTMLElement && target.hasAttribute("data-preview-placeholder")) continue;
    const preview = target instanceof Element
      ? target.closest<HTMLElement>(`.${styles.preview}`)
      : null;
    if (preview && byPreview.has(preview)) byPreview.get(preview)!.push(animation);
  }
  for (const preview of previews) {
    let placeholder = preview.querySelector<HTMLElement>(":scope > [data-preview-placeholder]");
    if (!placeholder) {
      placeholder = document.createElement("span");
      placeholder.dataset.previewPlaceholder = "";
      placeholder.setAttribute("aria-hidden", "true");
      preview.appendChild(placeholder);
    }
    placeholder.className = styles.previewPlaceholder;
    placeholder.getAnimations().forEach((animation) => animation.cancel());
    delete placeholder.dataset.previewFade;
    placeholder.style.removeProperty("opacity");
    placeholder.textContent = preview.dataset.previewName ?? "";
    const paused: Animation[] = [];
    for (const animation of byPreview.get(preview) ?? []) {
      animation.pause();
      paused.push(animation);
    }
    preview.dataset.previewFrozen = String(++previewFreezeSequence);
    frozen.push({ preview, placeholder, paused });
  }
}

let pendingPreviewRestore: (() => void) | undefined;

function restorePreview({ preview, placeholder, paused }: FrozenPreview, fade: boolean) {
  if (preview.dataset.previewFrozen === undefined) return;
  for (const animation of paused) {
    try {
      animation.play();
    } catch {
      // The demo may have unmounted while its preview was resting.
    }
  }
  delete preview.dataset.previewFrozen;
  if (!fade) {
    placeholder.getAnimations().forEach((animation) => animation.cancel());
    placeholder.remove();
    return;
  }
  const fadeId = String(++previewFreezeSequence);
  placeholder.dataset.previewFade = fadeId;
  const fadeOut = placeholder.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: previewRestore, easing: "ease-out", fill: "forwards" },
  );
  fadeOut.finished.then(() => {
    if (placeholder.dataset.previewFade === fadeId) placeholder.remove();
  }).catch(() => {});
}

function restorePreviews(frozen: FrozenPreview[], fade: boolean) {
  pendingPreviewRestore?.();
  if (!fade || !frozen.length) {
    for (const item of frozen) restorePreview(item, false);
    return;
  }
  let index = 0;
  let frame = 0;
  const flush = () => {
    window.clearTimeout(frame);
    while (index < frozen.length) restorePreview(frozen[index++], true);
    pendingPreviewRestore = undefined;
  };
  const step = () => {
    // Pace the reveal a row at a time so restoring live demos never lands as
    // one large style and layout task at the end of the flight.
    for (let count = 0; count < 3 && index < frozen.length; count++) {
      restorePreview(frozen[index++], true);
    }
    if (index < frozen.length) frame = window.setTimeout(step, 12);
    else pendingPreviewRestore = undefined;
  };
  pendingPreviewRestore = flush;
  step();
}

// Force the closed directory through layout once while the page is idle.
// When the sidebar opens, the browser only has to paint the already measured
// panel, not discover and lay out every name at the end of the animation.
function prewarmDirectory(list: HTMLElement) {
  if (list.dataset.libraryLayout === "sidebar") return;
  const slot = list.querySelector<HTMLElement>("[data-directory-slot]");
  const panel = slot?.firstElementChild as HTMLElement | null;
  if (!slot || !panel) return;
  const previous = slot.getAttribute("style");
  slot.style.display = "block";
  slot.style.position = "absolute";
  slot.style.top = "0";
  slot.style.left = "0";
  slot.style.width = "200px";
  slot.style.height = "auto";
  slot.style.visibility = "hidden";
  slot.style.pointerEvents = "none";
  void panel.getBoundingClientRect().height;
  void panel.scrollHeight;
  if (previous === null) slot.removeAttribute("style");
  else slot.setAttribute("style", previous);
}

// Read both layouts once. Cards travel with transforms only, the toolbar swaps
// through a static clone, and the directory fades in while the cards move.
function rearrange(
  list: HTMLElement,
  grid: HTMLElement | null,
  sidebar: boolean,
  interrupt: (() => void) | undefined,
  onFinish: () => void,
) {
  const bar = list.querySelector<HTMLElement>(`.${styles.controls}`)!;
  const cards = grid ? Array.from(grid.querySelectorAll<HTMLElement>(":scope > [data-effect-card]")) : [];
  const rect = (node: Element) => node.getBoundingClientRect();
  const oldCards = cards.map(rect);
  const opacity = cards.map((card) => Number(card.style.opacity || 1));
  const library = list.closest<HTMLElement>(`.${styles.library}`);
  const slot = list.querySelector<HTMLElement>("[data-directory-slot]");

  // Stop the previous flight first, leaving its target layout in place.
  interrupt?.();
  pendingPreviewRestore?.();
  const oldBarRect = rect(bar);
  const snapshot = cloneToolbar(bar, oldBarRect);
  const frozen: FrozenPreview[] = [];
  if (grid) {
    const restingCards = cards.filter((_, i) => {
      const box = oldCards[i];
      return box.bottom > -160 && box.top < window.innerHeight + 160;
    });
    freezePreviews(restingCards, frozen);
  }
  if (slot) {
    if (sidebar) {
      collapseSlot(slot);
      slot.style.visibility = "hidden";
    } else {
      resetSlot(slot);
    }
  }
  // Set this directly instead of matching :has() on the library. Toggling
  // data-moving through :has() made every descendant recalculate styles.
  library?.style.setProperty("overflow-x", "clip");
  list.removeAttribute("data-folded");
  syncLayout(list, grid, sidebar);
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
  freezePreviews(
    visible
      .filter(({ to }) => to.bottom > -160 && to.top < window.innerHeight + 160)
      .map(({ card }) => card),
    frozen,
  );
  bar.dataset.moving = "";
  const playback: Animation[] = [];
  playback.push(snapshot.animate(
    [
      { opacity: 1, transform: "translate3d(0, 0, 0)" },
      { opacity: 0, transform: sidebar ? "translate3d(0, -8px, 0)" : "translate3d(-8px, 0, 0)" },
    ],
    { duration: toolbarFade, easing: glideCss, fill: "both" },
  ));
  playback.push(bar.animate(
    [
      { opacity: 0, transform: "translate3d(0, 6px, 0)" },
      { opacity: 1, transform: "translate3d(0, 0, 0)" },
    ],
    { duration: toolbarFade, delay: 40, easing: glideCss, fill: "both" },
  ));

  const rowDelta = newCards[0] && oldCards[0] ? newCards[0].y - oldCards[0].y : 0;
  for (const { card, from, to, wraps, alpha } of visible) {
    playback.push(card.animate(
      cardFrames(from, to, wraps, alpha, sidebar, rowDelta),
      { duration, easing: "linear", fill: "both" },
    ));
  }
  if (sidebar && slot) {
    slot.style.removeProperty("height");
    slot.style.removeProperty("margin-bottom");
    slot.style.removeProperty("visibility");
    const panel = slot.firstElementChild as HTMLElement | null;
    if (panel) {
      playback.push(panel.animate(
        [
          { opacity: 0, transform: "translate3d(0, -8px, 0)" },
          { opacity: 1, transform: "translate3d(0, 0, 0)" },
        ],
        { duration: directoryReveal, delay: 50, easing: glideCss, fill: "both" },
      ));
    }
  }

  let stopped = false;
  let timer = 0;
  function finish(fadePreviews: boolean) {
    if (stopped) return;
    stopped = true;
    window.clearTimeout(timer);
    for (const animation of playback) animation.cancel();
    snapshot.remove();
    bar.style.removeProperty("opacity");
    bar.style.removeProperty("transform");
    delete bar.dataset.moving;
    library?.style.removeProperty("overflow-x");
    for (const { card } of visible) {
      card.style.transform = "";
      card.style.opacity = "";
    }
    restorePreviews(frozen, fadePreviews);
    if (slot) {
      if (sidebar) {
        slot.style.removeProperty("height");
        slot.style.removeProperty("margin-bottom");
        slot.style.removeProperty("visibility");
      } else {
        resetSlot(slot);
      }
    }
  }
  timer = window.setTimeout(() => {
    finish(true);
    onFinish();
  }, duration + 30);
  return () => {
    finish(false);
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
  const playback = motionAnimate(0, 1, {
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

function resetSlot(slot: HTMLElement) {
  slot.style.removeProperty("height");
  slot.style.removeProperty("margin-bottom");
  slot.style.removeProperty("visibility");
  const panel = slot.firstElementChild as HTMLElement | null;
  panel?.style.removeProperty("opacity");
  panel?.style.removeProperty("transform");
}

function resetDirectories(list: HTMLElement) {
  list.removeAttribute("data-folded");
  list.querySelector<HTMLElement>(`.${styles.controls}`)?.removeAttribute("data-folded");
  for (const slot of list.querySelectorAll<HTMLElement>("[data-directory-slot]")) {
    if (slot.inert) slot.remove();
    else resetSlot(slot);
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
    if (
      list.dataset.folding === "closing" ||
      list.hasAttribute("data-folded") ||
      list.querySelector(`.${styles.controls}`)?.hasAttribute("data-moving")
    ) return;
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
    const media = window.matchMedia(desktop);
    let stop: (() => void) | undefined;
    const idleWindow = window as IdleWindow;
    let cancelWarm: (() => void) | undefined;
    let warmTimer = 0;

    function warm() {
      cancelWarm = undefined;
      if (!list.isConnected || list.querySelector(`.${styles.controls}`)?.hasAttribute("data-moving")) return;
      if (list.dataset.libraryLayout !== "sidebar") prewarmDirectory(list);
    }

    function scheduleWarm(delay = 0) {
      if (!media.matches) return;
      cancelWarm?.();
      cancelWarm = undefined;
      window.clearTimeout(warmTimer);
      const run = () => {
        warmTimer = 0;
        if (!list.isConnected) return;
        if (idleWindow.requestIdleCallback) {
          const id = idleWindow.requestIdleCallback(warm, { timeout: 800 });
          cancelWarm = () => idleWindow.cancelIdleCallback?.(id);
        } else {
          warmTimer = window.setTimeout(warm, 140);
          cancelWarm = () => window.clearTimeout(warmTimer);
        }
      };
      if (delay > 0) warmTimer = window.setTimeout(run, delay);
      else run();
    }

    function moveControls(sidebar: boolean) {
      stop = rearrange(list, gridRef.current, sidebar, stop, () => {
        stop = undefined;
        scheduleWarm(40);
      });
    }

    function measure(animate: boolean) {
      const sidebar = list.dataset.libraryLayout === "sidebar";
      // The list's normal-flow origin stays put even when its toolbar sticks.
      const top = media.matches ? list.getBoundingClientRect().top : Infinity;
      const next = sidebar ? top < expandAt : top <= dockAt;
      if (!animate || reduced) {
        if (animate && sidebar === next) return;
        stop?.();
        stop = undefined;
        fold.current?.();
        fold.current = undefined;
        resetDirectories(list);
        syncLayout(list, gridRef.current, next);
        const slot = list.querySelector<HTMLElement>("[data-directory-slot]");
        if (slot) resetSlot(slot);
        scheduleWarm(80);
        return;
      }
      if (next === sidebar) return;
      fold.current?.();
      fold.current = undefined;
      resetDirectories(list);
      moveControls(next);
    }
    const onScroll = () => {
      measure(true);
      scheduleWarm(160);
    };
    const onResize = () => {
      measure(false);
      scheduleWarm(80);
    };
    onResize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    scheduleWarm(0);
    return () => {
      cancelWarm?.();
      window.clearTimeout(warmTimer);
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

function captureVisit(list: HTMLElement, grid: HTMLElement | null, filters: CatalogFilters, y: number) {
  // Read geometry once on departure, not on every scroll. Keep the center
  // card as an anchor if the column count or result order changes.
  const center = window.innerHeight / 2;
  const cards = grid?.querySelectorAll<HTMLElement>(":scope > [data-effect-card]") ?? [];
  let slug = "";
  let offset = 0;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    slug = card.dataset.effectCard!;
    offset = rect.top;
    if (rect.bottom >= center) break;
  }
  return {
    filters, slug,
    viewport: {
      offset, y, width: window.innerWidth,
      sidebar: list.dataset.libraryLayout === "sidebar",
    },
  };
}

function acceptsVisit(visit: LibraryVisit, filters: CatalogFilters) {
  const { searchParams, hash } = new URL(window.location.href);
  if (hash) return false;
  if (!["category", "q", "sort"].some((key) => searchParams.has(key))) return true;
  return filters.group === visit.filters.group && filters.sort === visit.filters.sort &&
    filters.query === visit.filters.query;
}

export function useLibraryReturn(
  listRef: RefObject<HTMLDivElement | null>,
  gridRef: RefObject<HTMLDivElement | null>,
  filters: CatalogFilters,
) {
  const pending = useRef<LibraryReturn | undefined>(undefined);
  const entered = useRef(false);
  const latest = useRef(filters);
  useLayoutEffect(() => { latest.current = filters; }, [filters]);

  useLayoutEffect(() => {
    const list = listRef.current!;
    // The router can remove the header before this subtree unmounts.
    // Near the top that clamps scrollY to zero and shifts all the cards.
    let y = window.scrollY;
    const onScroll = () => { y = window.scrollY; };
    const save = () => saveLibraryVisit(captureVisit(list, gridRef.current, latest.current, window.scrollY));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      const visit = captureVisit(list, gridRef.current, latest.current, y);
      // Ignore Strict Mode replay while keeping the pre-unmount geometry.
      queueMicrotask(() => {
        if (!list.isConnected || listRef.current !== list) saveLibraryVisit(visit);
      });
    };
  }, [listRef, gridRef]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (entered.current && !pending.current) return;
    entered.current = true;
    const saved = window.history.state?.effectDirectory;
    const visit = takeLibraryVisit();
    const canResume = Boolean(
      visit && acceptsVisit(visit, filters) &&
      (!saved || (visit.viewport.width === saved.width && window.innerWidth === saved.width)),
    );
    const returned = takeLibraryReturn();
    const returnedViewport = (returned as LibraryReturn | undefined)?.viewport;
    // Browser Back reports a workbench position without a viewport. Prefer
    // the captured library view there so the layout does not switch to the
    // sidebar and animate again while the return transition is landing.
    const position: LibraryReturn | undefined = pending.current ??
      (saved && canResume && !returnedViewport ? visit : returned) ??
      (canResume ? visit : undefined);
    if (!position && !saved) return;

    if (position) {
      const { group, sort, query } = position.filters;
      if (group !== filters.group || sort !== filters.sort || query !== filters.query) {
        // Wait for useSearchParams and the rendered cards to agree before
        // measuring. Preserve unrelated parameters on the library entry.
        pending.current = position;
        const url = new URL(window.location.href);
        for (const [key, value] of Object.entries({
          category: group === "all" ? "" : group,
          sort: sort === "recommended" ? "" : sort,
          q: query,
        })) {
          if (value) url.searchParams.set(key, value);
          else url.searchParams.delete(key);
        }
        window.history.replaceState(null, "", url);
        return;
      }
    }
    pending.current = undefined;
    if (saved) {
      const state = { ...window.history.state };
      delete state.effectDirectory;
      window.history.replaceState(state, "");
    }

    // Measure the actual row after docking. A four-column measurement can
    // put the selected card several screens away once the sidebar appears.
    const resume = position?.viewport;
    const margin = parseFloat(getComputedStyle(list).scrollMarginTop);
    const start = list.getBoundingClientRect().top + window.scrollY - margin;
    const sidebar = window.matchMedia(desktop).matches && (!resume || resume.sidebar || resume.y >= start);
    const grid = gridRef.current;
    syncLayout(list, grid, sidebar);
    const slug = position?.slug ?? saved?.slug;
    const card = slug && grid?.querySelector<HTMLElement>(`[data-effect-card="${CSS.escape(slug)}"]`);
    let top = resume?.y ?? start;
    if (card && grid) {
      const rect = card.getBoundingClientRect();
      const inset = sidebar ? dockAt : list.firstElementChild!.getBoundingClientRect().height + margin;
      const cardTop = rect.top + window.scrollY;
      const end = grid.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 16;
      const center = cardTop + (rect.height - window.innerHeight - inset) / 2;
      top = Math.max(start, Math.min(center, end));
      if (resume) {
        if (!resume.sidebar && resume.y < start) {
          top = resume.y;
        } else if (resume.width === window.innerWidth && resume.sidebar === sidebar) {
          top = cardTop - resume.offset;
        }
      }
      // Ordinary Back keeps the exact previous view if it still shows the card.
      if (saved?.slug === slug && saved.width === window.innerWidth &&
          cardTop >= saved.y + inset - 1 && cardTop + rect.height <= saved.y + window.innerHeight + 1) {
        top = saved.y;
      }
    }
    const restore = () => {
      window.scrollTo({ top, behavior: "instant" });
      announceScrollPosition();
    };
    restore();
    // Back can start a native smooth scroll to the old offset after the
    // router commits. Cancel it before the first painted frame.
    requestAnimationFrame(() => {
      if (listRef.current === list && list.isConnected) restore();
    });
  }, [listRef, gridRef, filters.group, filters.query, filters.sort]);
}
