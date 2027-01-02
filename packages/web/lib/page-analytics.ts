import { API_ORIGIN } from "./auth";
import { currentLocale } from "./growth";

export const VISITOR_STORAGE_KEY = "fc-visitor-id";
export const SESSION_STORAGE_KEY = "fc-visitor-session";
const UUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const PATH_RE = /^\/[A-Za-z0-9\-_.\/]*$/;
const STATIC_RE = /\.(?:js|mjs|css|png|jpe?g|gif|svg|ico|webp|avif|woff2?|ttf|map|txt|xml|json|mp4|webm|pdf)$/i;

export function isTrackablePath(pathname: string): boolean {
  if (!pathname || pathname.length > 180 || !pathname.startsWith("/") || pathname.startsWith("//")) return false;
  if (!PATH_RE.test(pathname) || pathname.includes("..")) return false;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api") || pathname.startsWith("/_next")) return false;
  if (pathname === "/me" || pathname.startsWith("/me/")) return false;
  if (pathname === "/s" || pathname.startsWith("/s/")) return false;
  if (pathname === "/mcp" || (pathname.startsWith("/mcp/") && !pathname.startsWith("/mcp/setup"))) return false;
  if (pathname.startsWith("/health") || pathname.startsWith("/.well-known")) return false;
  if (pathname === "/robots.txt" || pathname === "/sitemap.xml" || pathname === "/favicon.ico") return false;
  if (pathname === "/catalog.json" || pathname === "/mcp.md" || pathname === "/opengraph-image") return false;
  return !STATIC_RE.test(pathname);
}

/** Query strings, hash fragments, and effect parameters never create a new pageview. */
export function normalizeTrackedPath(rawPath: string, notFound = false): string | null {
  let path = rawPath.split("?", 1)[0].split("#", 1)[0];
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (notFound) return isTrackablePath(path) ? path : "/404";
  return isTrackablePath(path) ? path : null;
}

export function referrerHostname(referrer: string): string | undefined {
  if (!referrer) return undefined;
  try {
    const url = new URL(referrer);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (!host || host.length > 253 || !/^[a-z0-9.-]+$/.test(host)) return undefined;
    return host.startsWith("www.") ? host.slice(4) : host;
  } catch {
    return undefined;
  }
}

function trackingToken(value: string | null): string | undefined {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9._~-]{0,63}$/.test(normalized) ? normalized : undefined;
}

function clickIdType(params: URLSearchParams): string | undefined {
  for (const key of ["gclid", "fbclid", "msclkid", "ttclid"]) {
    if (params.get(key)) return key;
  }
  for (const key of params.keys()) {
    if (key !== "gclid" && key.endsWith("clid") && params.get(key)) return "other";
  }
  return undefined;
}

function readId(storage: Storage | undefined, key: string): string | undefined {
  if (!storage) return undefined;
  try {
    const existing = storage.getItem(key);
    if (existing && UUID_RE.test(existing)) return existing.toLowerCase();
    const id = crypto.randomUUID();
    storage.setItem(key, id);
    return id;
  } catch {
    return undefined;
  }
}

function storage(kind: "local" | "session"): Storage | undefined {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return undefined;
  }
}

let lastTracked: { path: string; at: number } | null = null;
let previousPath: string | null = null;
let activePath: string | null = null;
let flushPageTime: (() => void) | undefined;
let pendingNotFound: string | null = null;
let firstLoad = true;

export function markNotFound(pathname: string) {
  pendingNotFound = pathname;
}

export function resetPageTrackerState() {
  lastTracked = null; previousPath = null; activePath = null; pendingNotFound = null; firstLoad = true;
}

export function trackPageview(rawPath: string, options: { notFound?: boolean; now?: number } = {}) {
  if (typeof window === "undefined") return;
  const pendingMatch = !options.notFound && pendingNotFound === rawPath;
  const notFound = options.notFound === true || pendingMatch;
  if (pendingMatch) pendingNotFound = null;
  const path = normalizeTrackedPath(rawPath, notFound);
  const now = options.now ?? Date.now();
  // React Strict Mode and repeated mount effects within a moment describe the same visit.
  if (path && activePath === path && lastTracked?.path === path && now - lastTracked.at < 1500) return;
  // The heartbeat timer survives client-side navigation. Settle its pending
  // interval against the old path before replacing it, including excluded routes.
  flushPageTime?.();
  if (!path) { activePath = null; previousPath = null; return; }
  const visitorId = readId(storage("local"), VISITOR_STORAGE_KEY);
  const sessionId = readId(storage("session"), SESSION_STORAGE_KEY);
  if (!visitorId || !sessionId) { activePath = null; previousPath = null; return; }
  const prev = previousPath && previousPath !== path ? previousPath : undefined;
  let referrerHost: string | undefined;
  if (firstLoad && !prev) referrerHost = referrerHostname(document.referrer);
  firstLoad = false;
  previousPath = path;
  activePath = path;
  lastTracked = { path, at: now };
  const body: Record<string, unknown> = {
    eventId: crypto.randomUUID(), path, visitorId, sessionId, width: window.innerWidth,
    locale: currentLocale(),
    viewportClass: window.innerWidth <= 767 ? "mobile" : window.innerWidth <= 1023 ? "tablet" : "desktop",
  };
  const params = new URLSearchParams(window.location.search);
  const utmSource = trackingToken(params.get("utm_source"));
  const utmMedium = trackingToken(params.get("utm_medium"));
  const utmCampaign = trackingToken(params.get("utm_campaign"));
  const clickId = clickIdType(params);
  if (utmSource) body.utmSource = utmSource;
  if (utmMedium) body.utmMedium = utmMedium;
  if (utmCampaign) body.utmCampaign = utmCampaign;
  if (clickId) body.clickIdType = clickId;
  if (prev) body.prevPath = prev;
  if (referrerHost) body.referrerHost = referrerHost;
  if (notFound) body.notFound = true;
  void fetch(API_ORIGIN + "/api/analytics/pageview", {
    method: "POST", credentials: "include", cache: "no-store", referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true,
  }).catch(() => { /* Page analytics is optional and never blocks the interface. */ });
}

function sendHeartbeat(path: string, deltaMs: number) {
  const sessionId = readId(storage("session"), SESSION_STORAGE_KEY);
  if (!sessionId || deltaMs < 1) return;
  void fetch(API_ORIGIN + "/api/analytics/heartbeat", {
    method: "POST", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, eventId: crypto.randomUUID(), path, deltaMs: Math.min(Math.round(deltaMs), 120000) }),
    keepalive: true,
  }).catch(() => { /* Ignore heartbeat failures. */ });
}

/**
 * Counts visible time only. Hidden tabs and minimized windows stop the clock.
 * The server owns the 30 minute idle threshold and decides whether a resumed
 * heartbeat continues or renews the visit; the tab keeps its session marker.
 */
export function startHeartbeatTracking(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => undefined;
  let visibleSince: number | null = null;
  const flush = () => {
    // visibilitychange runs after visibilityState has already changed.
    if (visibleSince === null) return;
    const now = performance.now();
    const delta = now - visibleSince;
    visibleSince = now;
    if (activePath && delta >= 1) sendHeartbeat(activePath, delta);
  };
  const pause = () => {
    flush();
    visibleSince = null;
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      visibleSince ??= performance.now();
    } else {
      pause();
    }
  };
  onVisibility();
  flushPageTime = flush;
  const timer = window.setInterval(flush, 15000);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", pause);
  window.addEventListener("pageshow", onVisibility);
  return () => {
    pause();
    if (flushPageTime === flush) flushPageTime = undefined;
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", pause);
    window.removeEventListener("pageshow", onVisibility);
  };
}
