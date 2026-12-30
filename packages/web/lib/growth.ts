import { API_ORIGIN } from "./auth";

const VISITOR_KEY = "fc-visitor-id";
const SESSION_KEY = "fc-visitor-session";
const LOCALE_KEY = "fc-locale";
const UUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export type GrowthFields = {
  slug?: string;
  target?: string;
  surface?: string;
  method?: string;
  resultCount?: number;
  position?: number;
  pagePath?: string;
  locale?: string;
};

function readId(kind: "local" | "session", key: string): string | undefined {
  try {
    const storage = kind === "local" ? window.localStorage : window.sessionStorage;
    const existing = storage.getItem(key);
    if (existing && UUID_RE.test(existing)) return existing.toLowerCase();
    if (typeof crypto === "undefined" || !crypto.randomUUID) return undefined;
    const id = crypto.randomUUID();
    storage.setItem(key, id);
    return id;
  } catch {
    return undefined;
  }
}

export function currentLocale(): "zh" | "en" {
  if (typeof window === "undefined") return "zh";
  try {
    const stored = window.localStorage.getItem(LOCALE_KEY);
    if (stored === "zh" || stored === "en") return stored;
  } catch {
    // Fall through to the document language.
  }
  const lang = (document.documentElement.lang || navigator.language || "zh").toLowerCase();
  return lang.startsWith("en") ? "en" : "zh";
}

function cleanPath(path: string): string {
  const trimmed = path.split("?", 1)[0].split("#", 1)[0];
  if (!trimmed.startsWith("/")) return "/";
  if (trimmed.length > 1 && trimmed.endsWith("/")) return trimmed.slice(0, -1);
  return trimmed;
}

export function growthTracking(): {
  visitorId: string | undefined;
  sessionId: string | undefined;
  locale: "zh" | "en";
  pagePath: string;
} {
  if (typeof window === "undefined") {
    return { visitorId: undefined, sessionId: undefined, locale: "zh", pagePath: "/" };
  }
  return {
    visitorId: readId("local", VISITOR_KEY),
    sessionId: readId("session", SESSION_KEY),
    locale: currentLocale(),
    pagePath: cleanPath(window.location.pathname),
  };
}

/** Sends one non-blocking first-party growth event. Only whitelisted metadata is accepted by the API. */
export function recordGrowth(name: string, fields: GrowthFields = {}): void {
  if (typeof window === "undefined" || typeof crypto === "undefined" || !crypto.randomUUID) return;
  const tracking = growthTracking();
  const body: Record<string, unknown> = {
    eventId: crypto.randomUUID(),
    name,
    ...(tracking.visitorId ? { visitorId: tracking.visitorId } : {}),
    ...(tracking.sessionId ? { sessionId: tracking.sessionId } : {}),
    locale: tracking.locale,
    pagePath: tracking.pagePath,
    ...fields,
  };
  void fetch(API_ORIGIN + "/api/analytics/events", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {
    // Growth telemetry is optional and never blocks the interface.
  });
}

export function growthQueryString(): string {
  const tracking = growthTracking();
  const params = new URLSearchParams();
  if (tracking.visitorId) params.set("visitorId", tracking.visitorId);
  if (tracking.sessionId) params.set("sessionId", tracking.sessionId);
  params.set("locale", tracking.locale);
  return params.toString();
}
