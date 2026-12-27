import { useEffect, useSyncExternalStore } from "react";
import { trackEvent, type CopyAnalytics } from "./analytics";
import { API_ORIGIN } from "./auth";

const base = API_ORIGIN + "/api/effects";
const empty: Readonly<Record<string, number>> = {};
let totals = empty;
const listeners = new Set<() => void>();
const pending = new Map<string, Promise<void>>();
const loaded = new Map<string, number>();
const browserKey = "fc-copy-browser";

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notify() {
  listeners.forEach((listener) => listener());
}

// Totals only grow. An earlier GET or POST may finish after a newer write.
function merge(key: string, values: Record<string, unknown>) {
  const next = { ...totals };
  let changed = !loaded.has(key);
  loaded.set(key, Date.now());
  for (const [slug, value] of Object.entries(values)) {
    if (typeof value === "number" && Number.isSafeInteger(value) && value > (next[slug] ?? 0)) {
      next[slug] = value;
      changed = true;
    }
  }
  if (changed) {
    totals = next;
    notify();
  }
}

async function request(slug: string, body?: string) {
  const path = slug ? "/" + encodeURIComponent(slug) : "";
  const response = await fetch(base + path + "/copies", {
    credentials: body ? "include" : "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    ...(body && { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }),
  });
  if (!response.ok) throw new Error("COPY_REQUEST_FAILED");
  const data = await response.json();
  if (slug) {
    if (data.slug !== slug || !Number.isSafeInteger(data.count)) throw new Error("INVALID_TOTAL");
    merge(slug, { [slug]: data.count });
  } else {
    if (!data.counts || typeof data.counts !== "object") throw new Error("INVALID_TOTALS");
    merge(slug, data.counts);
  }
}

function refresh(slug: string) {
  if (pending.has(slug) || pending.has("")) return;
  if (Date.now() - Math.max(loaded.get(slug) ?? 0, loaded.get("") ?? 0) < 15_000) return;
  const previous = loaded.get(slug);
  const read = request(slug).catch(() => {
    // Do not invalidate a newer successful write when an older read fails.
    if (loaded.get(slug) === previous && loaded.delete(slug)) notify();
  }).finally(() => pending.delete(slug));
  pending.set(slug, read);
}

export function useCopyCounts(slug = "") {
  // A detail response alone must never rank a partially loaded catalog.
  const counts = useSyncExternalStore(
    subscribe,
    () => loaded.has("") || loaded.has(slug) ? totals : empty,
    () => empty,
  );
  useEffect(() => {
    const reload = () => refresh(slug);
    reload();
    window.addEventListener("pageshow", reload);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener("pageshow", reload);
      window.removeEventListener("focus", reload);
    };
  }, [slug]);
  return counts;
}

export function recordPromptCopy(meta: CopyAnalytics) {
  const { slug, surface, stack, variant, lang } = meta;
  trackEvent("copy_prompt", { slug, surface, stack, variant, lang });
  void sendCopy(slug, stack, variant, lang).catch(() => {
    // Clipboard success is independent of telemetry. Never retry an ambiguous write.
  });
}

function browserIdForCopy() {
  try {
    const existing = localStorage.getItem(browserKey);
    if (existing && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(existing)) {
      return existing;
    }
    const id = crypto.randomUUID();
    localStorage.setItem(browserKey, id);
    return id;
  } catch {
    // Without durable storage, guest copies contribute only to raw totals.
    return undefined;
  }
}

async function sendCopy(slug: string, stack: string, variant: string, lang: string) {
  const requestId = crypto.randomUUID();
  const browserId = navigator.locks
    ? await navigator.locks.request(browserKey, browserIdForCopy)
    : browserIdForCopy();
  await request(slug, JSON.stringify({ stack, variant, lang, requestId, browserId }));
}
