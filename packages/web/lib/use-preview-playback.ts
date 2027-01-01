"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DemoPreview } from "@/content/effects/types";

export const PREVIEW_VISIBILITY_THRESHOLD = 0.4;
export const PREVIEW_PRELOAD_MARGIN = "200px 0px";
const BATCH_STEP_MS = 60;
const BATCH_MAX_DELAY_MS = 180;

type PreviewObserverCallback = (entry: IntersectionObserverEntry) => void;

function createSharedObserver(options: IntersectionObserverInit) {
  let observer: IntersectionObserver | null = null;
  const listeners = new Map<Element, Set<PreviewObserverCallback>>();

  return (element: Element, callback: PreviewObserverCallback) => {
    if (typeof IntersectionObserver === "undefined") return () => {};
    if (!observer) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const pending = listeners.get(entry.target);
          if (!pending) continue;
          for (const listener of [...pending]) listener(entry);
        }
      }, options);
    }
    let pending = listeners.get(element);
    if (!pending) {
      pending = new Set();
      listeners.set(element, pending);
      observer.observe(element);
    }
    pending.add(callback);

    return () => {
      const current = listeners.get(element);
      if (!current) return;
      current.delete(callback);
      if (current.size > 0) return;
      listeners.delete(element);
      observer?.unobserve(element);
      if (listeners.size === 0) {
        observer?.disconnect();
        observer = null;
      }
    };
  };
}

const observePreviewVisibility = createSharedObserver({
  threshold: [0, PREVIEW_VISIBILITY_THRESHOLD],
});
const observePreviewPreload = createSharedObserver({
  rootMargin: PREVIEW_PRELOAD_MARGIN,
  threshold: 0,
});

/** Effects whose home card gets a replay control once the demo ran. */
export const PREVIEW_REPLAY_SLUGS: ReadonlySet<string> = new Set([
  "staggered-text",
  "stagger-list",
  "animated-number",
  "digit-roller",
]);

type PendingPlay = {
  run: () => void;
  cancelled: () => boolean;
};

const pendingPlays: PendingPlay[] = [];
let drainTimer: number | null = null;
let batchStartedAt = 0;

function pumpPendingPlays() {
  drainTimer = null;
  const next = pendingPlays.shift();
  if (next && !next.cancelled()) next.run();
  const elapsed = Date.now() - batchStartedAt;
  if (elapsed >= BATCH_MAX_DELAY_MS) {
    while (pendingPlays.length > 0) {
      const entry = pendingPlays.shift();
      if (entry && !entry.cancelled()) entry.run();
    }
    batchStartedAt = 0;
    return;
  }
  if (pendingPlays.length === 0) return;
  drainTimer = window.setTimeout(
    pumpPendingPlays,
    Math.min(BATCH_STEP_MS, BATCH_MAX_DELAY_MS - elapsed),
  );
}

function enqueuePlay(entry: PendingPlay) {
  if (pendingPlays.length === 0 && drainTimer === null) {
    batchStartedAt = Date.now();
  }
  pendingPlays.push(entry);
  if (drainTimer !== null) return;
  const elapsed = Date.now() - batchStartedAt;
  drainTimer = window.setTimeout(
    pumpPendingPlays,
    Math.max(0, Math.min(BATCH_STEP_MS, BATCH_MAX_DELAY_MS - elapsed)),
  );
}

export type PlayedPreviewSet = { current: Set<string> };

export function usePreviewPlayback({
  slug,
  playedRef,
  deferDemo = false,
  recycle = false,
}: {
  slug: string;
  playedRef: PlayedPreviewSet;
  deferDemo?: boolean;
  recycle?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(!deferDemo);
  const [visible, setVisible] = useState(false);
  const [play, setPlay] = useState(0);
  const [replay, setReplay] = useState(0);

  const visibleRef = useRef(false);
  const inViewRef = useRef(false);
  const scheduledRef = useRef(false);
  const entryCancelledRef = useRef(false);
  const pointerInsideRef = useRef(false);
  const hoverReplayConsumedRef = useRef(false);

  useEffect(() => {
    if (ready && !recycle) return;
    if (!deferDemo) {
      setReady(true);
      return;
    }
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setReady(true);
      return;
    }
    // A packaged demo owns a browser frame. Release it once the card is well
    // outside the preload margin, instead of retaining every visited iframe.
    let pending: ReturnType<typeof setTimeout> | undefined;
    const stop = observePreviewPreload(element, (entry) => {
      clearTimeout(pending);
      if (!entry.isIntersecting) {
        if(recycle&&ready)pending=setTimeout(()=>setReady(false),1200);
        return;
      }
      if(!recycle)stop();
      setReady(true);
    });
    return ()=>{clearTimeout(pending);stop()};
  }, [deferDemo, ready,recycle]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const played = playedRef.current;
    entryCancelledRef.current = false;

    const show = () => {
      if (entryCancelledRef.current) return;
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      if (played.has(slug) || scheduledRef.current) return;
      scheduledRef.current = true;
      enqueuePlay({
        cancelled: () => entryCancelledRef.current || !inViewRef.current,
        run: () => {
          scheduledRef.current = false;
          if (entryCancelledRef.current || !inViewRef.current) return;
          if (played.has(slug)) return;
          played.add(slug);
          hoverReplayConsumedRef.current = pointerInsideRef.current;
          setPlay((value) => value + 1);
        },
      });
    };

    const hide = () => {
      scheduledRef.current = false;
      if (visibleRef.current) {
        visibleRef.current = false;
        setVisible(false);
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      inViewRef.current = true;
      if (!played.has(slug)) {
        played.add(slug);
        setPlay((value) => value + 1);
      }
      setVisible(true);
      visibleRef.current = true;
      return () => {
        entryCancelledRef.current = true;
      };
    }

    const stopObserving = observePreviewVisibility(element, (entry) => {
      inViewRef.current =
        entry.isIntersecting &&
        entry.intersectionRatio >= PREVIEW_VISIBILITY_THRESHOLD;
      if (inViewRef.current && document.visibilityState === "visible") {
        show();
      } else {
        hide();
      }
    });

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        hide();
      } else if (inViewRef.current) {
        show();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onPointerEnter = () => {
      pointerInsideRef.current = true;
      if (!finePointer || !played.has(slug)) return;
      if (hoverReplayConsumedRef.current) return;
      hoverReplayConsumedRef.current = true;
      if (document.visibilityState !== "hidden") {
        setReplay((value) => value + 1);
      }
    };
    const onPointerLeave = () => {
      pointerInsideRef.current = false;
      hoverReplayConsumedRef.current = false;
    };

    element.addEventListener("pointerenter", onPointerEnter);
    element.addEventListener("pointerleave", onPointerLeave);

    return () => {
      entryCancelledRef.current = true;
      scheduledRef.current = false;
      stopObserving();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      element.removeEventListener("pointerenter", onPointerEnter);
      element.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [playedRef, slug]);

  const replayNow = useCallback(() => {
    if (document.visibilityState === "hidden") return;
    hoverReplayConsumedRef.current = true;
    setReplay((value) => value + 1);
  }, []);

  const preview: DemoPreview = { visible, play, replay };

  return {
    ref,
    ready,
    preview,
    replay: replayNow,
    canReplay: PREVIEW_REPLAY_SLUGS.has(slug),
  };
}
