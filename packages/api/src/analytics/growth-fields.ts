import { createHmac } from "node:crypto";

export const LOCALE_VALUES = ["zh", "en"] as const;
export const VIEWPORT_CLASSES = ["mobile", "tablet", "desktop"] as const;
export const CLICK_ID_TYPES = ["gclid", "fbclid", "msclkid", "ttclid", "other"] as const;

export const GROWTH_EVENT_NAMES = [
  "cta_click",
  "search_result_click",
  "copy_link",
  "export",
  "auth_prompt",
  "login_start",
  "register_start",
] as const;

export const CTA_TARGETS = [
  "browse_effects",
  "effect_card",
  "nav_effects",
  "nav_favorites",
  "nav_login",
  "nav_register",
  "nav_mcp",
  "open_in_effects",
  "mcp_setup",
] as const;

const TOKEN_RE = /^[a-z0-9][a-z0-9._~-]{0,63}$/;
const EVENT_TOKEN_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PATH_RE = /^\/[A-Za-z0-9\-_.\/]*$/;

export function sanitizeToken(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return TOKEN_RE.test(normalized) ? normalized : null;
}

export function sanitizeEventToken(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return EVENT_TOKEN_RE.test(value) ? value : null;
}

export function sanitizeLocale(value: unknown): string | null {
  return value === "zh" || value === "en" ? value : null;
}

export function sanitizeViewportClass(value: unknown): string | null {
  return typeof value === "string" && (VIEWPORT_CLASSES as readonly string[]).includes(value) ? value : null;
}

export function viewportClassForWidth(width: number): string | null {
  if (!Number.isFinite(width) || width <= 0) return null;
  if (width <= 767) return "mobile";
  if (width <= 1023) return "tablet";
  return "desktop";
}

export function sanitizeClickIdType(value: unknown): string | null {
  return typeof value === "string" && (CLICK_ID_TYPES as readonly string[]).includes(value) ? value : null;
}

export function sanitizeGrowthPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 180) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("?") || value.includes("#")) return null;
  if (value.includes("\\") || value.includes("..") || !PATH_RE.test(value)) return null;
  return value;
}

export function sanitizeSlug(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 80 || !SLUG_RE.test(value)) return null;
  return value;
}

export function sanitizeSurface(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 32) return null;
  return EVENT_TOKEN_RE.test(value) ? value : null;
}

export function sanitizeGrowthEventName(value: unknown): string | null {
  if (typeof value !== "string" || !(GROWTH_EVENT_NAMES as readonly string[]).includes(value)) return null;
  return value;
}

export function analyticsSalt(config: { get: (key: string) => string | undefined }): string {
  return config.get("ANALYTICS_SALT") || config.get("JWT_SECRET") || "local-analytics-salt";
}

export function analyticsMarker(salt: string, kind: string, id: string): string {
  return createHmac("sha256", salt).update(kind + ":" + id).digest("hex");
}

export function weekStart(day: number): number {
  return day - ((day + 3) % 7);
}
