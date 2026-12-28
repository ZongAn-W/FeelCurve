"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Params } from "@/content/effects/types";

/** Only demos that replay from the first frame need the parameter snapshot. */
export const MERGED_PREVIEW_SLUGS = new Set(["staggered-text", "stagger-list"]);

const KEYBOARD_SETTLE_MS = 120;

/**
 * Keeps the prompt parameters immediate while giving the two replay-from-start
 * demos one stable snapshot per drag (or one per keyboard burst).
 */
export function useMergedPreviewParams(slug: string, params: Params) {
  const merging = MERGED_PREVIEW_SLUGS.has(slug);
  const [demoParams, setDemoParams] = useState(params);
  const [holding, setHolding] = useState(false);
  const holdingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  useEffect(() => {
    if (!merging || holdingRef.current || params === demoParams) return;
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setDemoParams(paramsRef.current);
    }, KEYBOARD_SETTLE_MS);
    return clearTimer;
  }, [params, demoParams, merging, clearTimer]);

  const beginDrag = useCallback(() => {
    if (!MERGED_PREVIEW_SLUGS.has(slug)) return;
    clearTimer();
    holdingRef.current = true;
    setHolding(true);
  }, [slug, clearTimer]);

  const endDrag = useCallback(() => {
    if (!MERGED_PREVIEW_SLUGS.has(slug) || !holdingRef.current) return;
    clearTimer();
    holdingRef.current = false;
    setHolding(false);
    setDemoParams(paramsRef.current);
  }, [slug, clearTimer]);

  /** Preempt any pending keyboard commit (reset, option toggle, explicit replay). */
  const commit = useCallback(
    (next: Params) => {
      if (!MERGED_PREVIEW_SLUGS.has(slug)) return;
      clearTimer();
      holdingRef.current = false;
      setHolding(false);
      setDemoParams(next);
    },
    [slug, clearTimer],
  );

  return {
    params: merging ? demoParams : params,
    hold: merging && holding,
    beginDrag,
    endDrag,
    commit,
  };
}
