import { animate, cubicBezier } from "motion/react";
import { useLayoutEffect, useRef, type RefObject } from "react";
import {
  saveLibraryVisit, takeLibraryReturn, takeLibraryVisit,
  type CatalogFilters, type LibraryReturn, type LibraryVisit,
} from "./catalogNavigation";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { announceScrollPosition } from "@/lib/scroll-state";
import styles from "./EffectLibrary.module.css";

const glide = cubicBezier(0.22, 1, 0.36, 1);
const duration = 500;
const dockAt = 73;
const expandAt = 105;
const desktop = "(width > 1200px) and (height >= 480px)";
const foldDuration = 260;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const phase = (time: number, start: number, end: number) =>
  glide(Math.max(0, Math.min(1, (time - start) / (end - start))));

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
  const library = list.closest<HTMLElement>(`.${styles.library}`);

  // Capture the actual in-flight positions before clearing any transforms.
  interrupt?.();
  // Set this directly instead of matching :has() on the library. Toggling
  // data-moving through :has() made every descendant recalculate styles.
  library?.style.setProperty("overflow-x", "clip");
  list.toggleAttribute("data-folded", sidebar);
  syncLayout(list, grid, sidebar);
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
    library?.style.removeProperty("overflow-x");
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
  list.querySelector<HTMLElement>(`.${styles.controls}`)?.removeAttribute("data-folded");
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
    const media = window.matchMedia(desktop);
    let stop: (() => void) | undefined;

    function openDirectory() {
      const slot = list.querySelector<HTMLElement>("[data-directory-slot]");
      if (slot && list.hasAttribute("data-folded")) collapseSlot(slot);
      list.removeAttribute("data-folded");
      list.querySelector<HTMLElement>(`.${styles.controls}`)?.removeAttribute("data-folded");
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
        syncLayout(list, gridRef.current, next);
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
