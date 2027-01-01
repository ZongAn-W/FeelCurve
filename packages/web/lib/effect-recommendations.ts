import { useEffect, useSyncExternalStore } from "react";
import { API_ORIGIN } from "./auth";

const base = API_ORIGIN + "/api/effects/recommendations";
export const RECOMMENDATION_CHANGE_KEY = "fc-recommendation-order";
const empty: readonly string[] = [];
let savedOrder: readonly string[] = empty;
let pending: Promise<void> | undefined;
let loadedAt = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notify() {
  listeners.forEach((listener) => listener());
}

function sameOrder(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((slug, index) => slug === b[index]);
}

function readOrder(data: unknown): readonly string[] | null {
  if (!data || typeof data !== "object") return null;
  const order = (data as { order?: unknown }).order;
  if (!Array.isArray(order)) return null;
  return order.filter((slug): slug is string => typeof slug === "string" && slug.length > 0);
}

async function request() {
  const response = await fetch(base, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("RECOMMENDATION_REQUEST_FAILED");
  const next = readOrder(await response.json());
  if (!next) throw new Error("INVALID_RECOMMENDATION_ORDER");
  loadedAt = Date.now();
  if (sameOrder(savedOrder, next)) return;
  savedOrder = next;
  notify();
}

function refresh() {
  if (pending || Date.now() - loadedAt < 15_000) return;
  pending = request().catch(() => {
    // Keep the last known order, or the built-in default, if the API is unavailable.
  }).finally(() => { pending = undefined; });
}

export function useRecommendationOrder(): readonly string[] {
  const order = useSyncExternalStore(subscribe, () => savedOrder, () => empty);
  useEffect(() => {
    // Visiting the page again revalidates immediately, even after an admin edit.
    loadedAt = 0;
    refresh();
    function onStorage(event: StorageEvent) {
      if (event.key !== RECOMMENDATION_CHANGE_KEY) return;
      loadedAt = 0;
      refresh();
    }
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return order;
}

/** Ask other open tabs to fetch the order after an admin save or reset. */
export function announceRecommendationOrder() {
  try {
    window.localStorage.setItem(RECOMMENDATION_CHANGE_KEY, String(Date.now()));
  } catch {
    // Storage can be unavailable in privacy modes. Other tabs still refresh on focus.
  }
}
