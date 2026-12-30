import { useEffect, useSyncExternalStore } from "react";
import { trackEvent, type CopyAnalytics } from "./analytics";
import { API_ORIGIN } from "./auth";
import { growthTracking } from "./growth";

const base = API_ORIGIN + "/api/effects";
type Counts = Record<string, number>;
const empty: { counts: Counts; mcp: Counts } = { counts: {}, mcp: {} };
let totals = empty;
let pending: Promise<void> | undefined;
let loadedAt = 0;
const listeners = new Set<() => void>();
const browserKey = "fc-copy-browser";

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notify() {
  listeners.forEach((listener) => listener());
}

// A stale batch may arrive after a successful copy. Merge each source independently.
function merge(web: Counts, mcp: Counts = {}) {
  const next = { counts: { ...totals.counts }, mcp: { ...totals.mcp } };
  for (const [slug, value] of Object.entries(web)) {
    const calls = mcp[slug] ?? 0;
    if (!Number.isSafeInteger(value) || !Number.isSafeInteger(calls) || value < 0 || calls < 0) continue;
    const prior = totals.mcp[slug] ?? 0;
    const copies = (totals.counts[slug] ?? 0) - prior;
    next.mcp[slug] = Math.max(calls, prior);
    next.counts[slug] = Math.max(value, copies) + next.mcp[slug];
  }
  totals = next;
  notify();
}

async function request(slug: string, body?: string) {
  const path = slug ? "/" + encodeURIComponent(slug) + "/copies" : "/usage";
  const response = await fetch(base + path, {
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
    merge({ [slug]: data.count });
  } else {
    if (!data.web || !data.mcp || typeof data.web !== "object" || typeof data.mcp !== "object") {
      throw new Error("INVALID_USAGE_TOTALS");
    }
    loadedAt = Date.now();
    merge(data.web, data.mcp);
  }
}

function refresh() {
  if (pending || Date.now() - loadedAt < 15_000) return;
  pending = request("").catch(() => {
    // Keep the last known totals if reporting is unavailable.
  }).finally(() => { pending = undefined; });
}

export function useUsageCounts() {
  const usage = useSyncExternalStore(subscribe, () => totals, () => empty);
  useEffect(() => {
    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return usage;
}

export function recordPromptCopy(meta: CopyAnalytics) {
  const { slug, surface, stack, variant, lang } = meta;
  trackEvent("copy_prompt", { slug, surface, stack, variant, lang });
  void sendCopy(slug, stack, variant, lang, surface).catch(() => {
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

async function sendCopy(slug: string, stack: string, variant: string, lang: string, surface: string) {
  const requestId = crypto.randomUUID();
  const browserId = navigator.locks
    ? await navigator.locks.request(browserKey, browserIdForCopy)
    : browserIdForCopy();
  const tracking = growthTracking();
  await request(slug, JSON.stringify({
    stack, variant, lang, requestId, browserId, surface,
    visitorId: tracking.visitorId, sessionId: tracking.sessionId,
    pagePath: tracking.pagePath, locale: tracking.locale,
  }));
}
