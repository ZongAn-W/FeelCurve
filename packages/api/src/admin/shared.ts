import { BadRequestException } from "@nestjs/common";
import { queryString } from "./range";

export const SURFACES = ["hero", "library_card", "effect_desktop", "effect_mobile", "prompt_panel", "other"] as const;
export const MCP_CLIENTS = ["codex", "cursor", "claude", "other", "unknown"] as const;
export const SOURCES = ["web", "mcp"] as const;
export const STACKS = ["auto", "react", "vanilla", "gsap", "vue"] as const;
export const VARIANTS = ["full", "compact", "retrofit"] as const;
export const LANGS = ["zh", "en"] as const;
export const DEDUP_REASONS = ["first_use", "window_duplicate", "same_day_duplicate", "guest_to_login_carried", "missing_identity", "historical_unknown"] as const;
export const PAGE_TYPES = ["home", "effects_list", "effect", "mcp_setup", "favorites", "login", "register", "privacy", "not_found", "page"] as const;

export type Numeric = number | bigint | null | undefined;

export function toNum(value: Numeric): number {
  if (typeof value === "bigint") return Number(value);
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function isoDate(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.toISOString() : null;
  const d = new Date(String(value));
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
}

export function ratio(numerator: number, denominator: number): number | null {
  return denominator > 0 ? numerator / denominator : null;
}

export function parsePaging(query: Record<string, unknown>, defaultSize = 25, maxSize = 100) {
  const rawPage = queryString(query.page);
  const rawSize = queryString(query.pageSize);
  const page = rawPage === undefined ? 1 : Number(rawPage);
  const pageSize = rawSize === undefined ? defaultSize : Number(rawSize);
  if (!Number.isInteger(page) || page < 1 || page > 100000) throw new BadRequestException("INVALID_PAGE");
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > maxSize) throw new BadRequestException("INVALID_PAGE_SIZE");
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export function parseSort(query: Record<string, unknown>, allowed: readonly string[], fallback: string) {
  const rawSort = queryString(query.sort);
  const rawOrder = queryString(query.order);
  const sort = rawSort ?? fallback;
  if (!allowed.includes(sort)) throw new BadRequestException("INVALID_SORT");
  const order = rawOrder ?? "desc";
  if (order !== "asc" && order !== "desc") throw new BadRequestException("INVALID_ORDER");
  return { sort, order: order as "asc" | "desc" };
}

export function parseOptionalBoolean(value: unknown, field: string): boolean | undefined {
  const raw = queryString(value);
  if (raw === undefined) return undefined;
  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  throw new BadRequestException("INVALID_" + field.toUpperCase());
}

export function parseOptionalEnum(value: unknown, allowed: readonly string[], field: string): string | undefined {
  const raw = queryString(value);
  if (raw === undefined || raw === "") return undefined;
  if (!allowed.includes(raw)) throw new BadRequestException("INVALID_" + field.toUpperCase());
  return raw;
}

export function parseOptionalText(value: unknown, field: string, maxLength = 80): string | undefined {
  const raw = queryString(value);
  if (raw === undefined) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > maxLength || /[\u0000-\u001f]/.test(trimmed)) throw new BadRequestException("INVALID_" + field.toUpperCase());
  return trimmed;
}

export const USAGE_EXPORT_LIMIT = 20000;
