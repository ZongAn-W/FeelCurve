import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Prisma } from "@prisma/client";
import { isUUID } from "class-validator";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { resolveRange, dayIso, type ResolvedRange } from "../admin/range";
import {
  analyticsMarker,
  analyticsSalt,
  CTA_TARGETS,
  sanitizeEventToken,
  sanitizeGrowthEventName,
  sanitizeGrowthPath,
  sanitizeLocale,
  sanitizeSlug,
  sanitizeSurface,
  weekStart,
} from "./growth-fields";
import { beijingDay, DAY_MS, dayEndUtc, dayStartUtc } from "./time";
import { isAutomated } from "./ua";

const MAX_PENDING = 128;
const EVENT_RATE_PER_MINUTE = 240;
const CORE_EVENTS = ["export", "copy_link"];
const RETENTION_OFFSETS = [1, 7, 30];
const ROLLUP_SCOPES = ["traffic", "landing", "usage", "signup", "event", "account", "retention", "activation", "rollup"];
const AUTH_PROMPT_TARGETS = ["favorite", "like", "login", "register"];
const EXPORT_METHODS = ["markdown", "json", "code", "link"];
const SEARCH_METHODS = ["query", "category", "filter", "sort"];

const GROWTH_EVENT_KEYS = new Set([
  "eventId", "name", "visitorId", "sessionId", "pagePath", "slug", "target", "surface", "method",
  "resultCount", "position", "locale",
]);

export interface GrowthContext {
  address: string;
  userId?: string | null;
  userAgent?: string;
}

export interface TrackingInput {
  visitorId?: unknown;
  sessionId?: unknown;
  locale?: unknown;
}

export interface AccountEventInput extends TrackingInput {
  userId?: string | null;
  action: "register" | "login" | "logout";
  method: string;
  success: boolean;
  failureReason?: string | null;
  now?: Date;
}

type MetricAccumulator = Map<string, { scope: string; dims: [string, string, string, string]; metric: string; value: number }>;

interface DailyMetricRow {
  day: number;
  scope: string;
  dim1: string;
  dim2: string;
  dim3: string;
  dim4: string;
  metric: string;
  value: number;
}

function asNumber(value: unknown): number {
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function percent(numerator: number, denominator: number): number {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function metricKey(scope: string, dims: [string, string, string, string], metric: string): string {
  return [scope, dims[0], dims[1], dims[2], dims[3], metric].join("\u0001");
}

function addMetric(acc: MetricAccumulator, scope: string, dims: [string, string, string, string], metric: string, value: number): void {
  if (!value) return;
  const key = metricKey(scope, dims, metric);
  const existing = acc.get(key);
  if (existing) existing.value += value;
  else acc.set(key, { scope, dims, metric, value });
}

function uuidOrNull(value: unknown): string | null {
  return typeof value === "string" && isUUID(value, "4") ? value.toLowerCase() : null;
}

function chunk<T>(items: T[], size = 500): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
  return result;
}

@Injectable()
export class GrowthService {
  private readonly logger = new Logger(GrowthService.name);
  private readonly salt: string;
  private writeTail: Promise<void> = Promise.resolve();
  private pending = 0;
  private readonly windows = new Map<string, { count: number; windowStart: number }>();

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.salt = analyticsSalt(config);
  }

  visitorMarker(id: string): string {
    return analyticsMarker(this.salt, "visitor", id);
  }

  sessionMarker(id: string): string {
    return analyticsMarker(this.salt, "session", id);
  }

  userMarker(id: string): string {
    return analyticsMarker(this.salt, "user", id);
  }

  private limit(key: string, max: number): void {
    const now = Date.now();
    const existing = this.windows.get(key);
    if (!existing || now - existing.windowStart >= 60_000) {
      if (this.windows.size >= 6000) {
        const oldest = this.windows.keys().next().value;
        if (oldest !== undefined) this.windows.delete(oldest);
      }
      this.windows.set(key, { count: 1, windowStart: now });
      return;
    }
    existing.count += 1;
    if (existing.count > max) throw new HttpException("ANALYTICS_RATE_LIMIT", HttpStatus.TOO_MANY_REQUESTS);
  }

  private enqueue<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    if (this.pending >= MAX_PENDING) throw new HttpException("ANALYTICS_BUSY", HttpStatus.TOO_MANY_REQUESTS);
    this.pending += 1;
    const task = this.writeTail.then(() => this.prisma.$transaction(fn, { timeout: 5000 }));
    this.writeTail = task.then(() => undefined, () => undefined);
    return task.finally(() => { this.pending -= 1; });
  }

  private async sql<T>(query: string, ...params: unknown[]): Promise<T[]> {
    return this.prisma.$queryRawUnsafe<T[]>(query, ...params);
  }

  async recordGrowthEvent(body: unknown, context: GrowthContext) {
    this.limit("ev:" + context.address, EVENT_RATE_PER_MINUTE);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const record = body as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (!GROWTH_EVENT_KEYS.has(key)) throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    const eventId = uuidOrNull(record.eventId);
    const visitorId = uuidOrNull(record.visitorId);
    const sessionId = uuidOrNull(record.sessionId);
    if (!eventId || !visitorId || !sessionId) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const name = sanitizeGrowthEventName(record.name);
    if (!name) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const pagePath = record.pagePath === undefined ? null : sanitizeGrowthPath(record.pagePath);
    if (record.pagePath !== undefined && !pagePath) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const slug = record.slug === undefined ? null : sanitizeSlug(record.slug);
    if (record.slug !== undefined && !slug) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const target = record.target === undefined ? null : sanitizeEventToken(record.target);
    if (record.target !== undefined && !target) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const surface = record.surface === undefined ? null : sanitizeSurface(record.surface);
    if (record.surface !== undefined && !surface) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const method = record.method === undefined ? null : sanitizeEventToken(record.method);
    if (record.method !== undefined && !method) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const locale = record.locale === undefined ? null : sanitizeLocale(record.locale);
    if (record.locale !== undefined && !locale) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const resultCount = record.resultCount === undefined ? null : record.resultCount;
    const position = record.position === undefined ? null : record.position;
    if (resultCount !== null && (typeof resultCount !== "number" || !Number.isInteger(resultCount) || resultCount < 0 || resultCount > 10000)) {
      throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    if (position !== null && (typeof position !== "number" || !Number.isInteger(position) || position < 1 || position > 1000)) {
      throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    if (name === "cta_click" && (!target || !(CTA_TARGETS as readonly string[]).includes(target))) {
      throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    if (name === "auth_prompt" && (!target || !AUTH_PROMPT_TARGETS.includes(target))) {
      throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    if ((name === "login_start" || name === "register_start") && (!method || !["email", "github"].includes(method))) {
      throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    if (name === "search_result_click" && (!slug || resultCount === null || position === null || (method !== null && !SEARCH_METHODS.includes(method)))) {
      throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    if (name === "export" && (!method || !EXPORT_METHODS.includes(method))) {
      throw new BadRequestException("INVALID_GROWTH_EVENT");
    }
    if (isAutomated(context.userAgent)) return { ok: true, ignored: true };
    const now = new Date();
    const day = beijingDay(now.getTime());
    const data = {
      occurredAt: now,
      day,
      name,
      visitorMarker: this.visitorMarker(visitorId),
      sessionMarker: this.sessionMarker(sessionId),
      userMarker: context.userId ? this.userMarker(context.userId) : null,
      pagePath,
      slug,
      target,
      surface,
      method,
      resultCount: resultCount as number | null,
      position: position as number | null,
      locale,
      eventId,
    };
    try {
      return await this.enqueue(async (tx) => {
        const duplicate = await tx.growthEvent.findUnique({ where: { eventId }, select: { id: true } });
        if (duplicate) return { ok: true as const, duplicate: true };
        await tx.growthEvent.create({ data });
        return { ok: true as const };
      });
    } catch (error) {
      if (typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002") {
        return { ok: true, duplicate: true };
      }
      throw error;
    }
  }

  async recordAccountEvent(input: AccountEventInput): Promise<void> {
    try {
      const now = input.now ?? new Date();
      const day = beijingDay(now.getTime());
      const visitorId = uuidOrNull(input.visitorId);
      const sessionId = uuidOrNull(input.sessionId);
      const visitorMarker = visitorId ? this.visitorMarker(visitorId) : null;
      const sessionMarker = sessionId ? this.sessionMarker(sessionId) : null;
      const userMarker = input.userId ? this.userMarker(input.userId) : null;
      const method = sanitizeEventToken(String(input.method || "").toLowerCase()) ?? "unknown";
      const failureReason = input.failureReason
        ? sanitizeEventToken(String(input.failureReason).toLowerCase()) ?? "unknown"
        : null;
      await this.prisma.$transaction(async (tx) => {
        const attribution = visitorMarker
          ? await tx.visitorAttribution.findUnique({ where: { visitorMarker } })
          : null;
        const locale = sanitizeLocale(input.locale) ?? attribution?.locale ?? null;
        await tx.accountEvent.create({
          data: {
            occurredAt: now,
            day,
            action: input.action,
            method,
            success: input.success,
            failureReason,
            userMarker,
            visitorMarker,
            sessionMarker,
            sourceChannel: attribution?.sourceChannel ?? null,
            utmSource: attribution?.utmSource ?? null,
            utmMedium: attribution?.utmMedium ?? null,
            utmCampaign: attribution?.utmCampaign ?? null,
            locale,
          },
        });
        if (input.action === "register" && input.success && userMarker) {
          const existing = await tx.userAttribution.findUnique({ where: { userMarker }, select: { id: true } });
          if (!existing) {
            await tx.userAttribution.create({
              data: {
                userMarker,
                createdAt: now,
                signupDay: day,
                cohortWeek: weekStart(day),
                registerMethod: method,
                visitorMarker,
                sessionMarker,
                sourceChannel: attribution?.sourceChannel ?? "unknown",
                referrerDomain: attribution?.referrerDomain ?? null,
                utmSource: attribution?.utmSource ?? null,
                utmMedium: attribution?.utmMedium ?? null,
                utmCampaign: attribution?.utmCampaign ?? null,
                clickIdType: attribution?.clickIdType ?? null,
                landingPath: attribution?.firstPath ?? null,
                firstSeenAt: attribution?.firstSeenAt ?? null,
                locale,
                viewportClass: attribution?.viewportClass ?? null,
                deviceType: attribution?.deviceType ?? null,
                browser: attribution?.browser ?? null,
                os: attribution?.os ?? null,
                country: attribution?.country ?? null,
                region: attribution?.region ?? null,
                city: attribution?.city ?? null,
              },
            });
          }
        }
      });
    } catch (error) {
      this.logger.warn(`Account event skipped: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }

  async recordReactionEvent(input: {
    userId?: string | null;
    visitorId?: unknown;
    sessionId?: unknown;
    locale?: unknown;
    slug: string;
    kind: "favorite" | "like";
    active: boolean;
  }): Promise<void> {
    try {
      const now = new Date();
      const visitorId = uuidOrNull(input.visitorId);
      const sessionId = uuidOrNull(input.sessionId);
      await this.prisma.growthEvent.create({
        data: {
          occurredAt: now,
          day: beijingDay(now.getTime()),
          name: `${input.kind}_${input.active ? "added" : "removed"}`,
          visitorMarker: visitorId ? this.visitorMarker(visitorId) : null,
          sessionMarker: sessionId ? this.sessionMarker(sessionId) : null,
          userMarker: input.userId ? this.userMarker(input.userId) : null,
          slug: input.slug,
          locale: sanitizeLocale(input.locale),
          eventId: randomUUID(),
        },
      });
    } catch (error) {
      this.logger.warn(`Reaction event skipped: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }

  private async visitorNames(markers: string[]): Promise<Map<string, { sourceChannel: string; utmCampaign: string | null }>> {
    const map = new Map<string, { sourceChannel: string; utmCampaign: string | null }>();
    const unique = Array.from(new Set(markers.filter(Boolean)));
    for (const part of chunk(unique)) {
      const rows = await this.prisma.visitorAttribution.findMany({
        where: { visitorMarker: { in: part } },
        select: { visitorMarker: true, sourceChannel: true, utmCampaign: true },
      });
      for (const row of rows) map.set(row.visitorMarker, { sourceChannel: row.sourceChannel, utmCampaign: row.utmCampaign });
    }
    return map;
  }

  private async metricsForDay(day: number): Promise<DailyMetricRow[]> {
    const [pageViews, usageRows, signups, growthEvents, accountEvents] = await Promise.all([
      this.prisma.pageViewEvent.findMany({
        where: { day },
        select: {
          pagePath: true, pageType: true, visitorMarker: true, sessionId: true, sourceChannel: true,
          firstChannel: true, utmSource: true, utmMedium: true, utmCampaign: true, firstLandingPath: true,
          deviceType: true, locale: true, isNewVisitor: true, engagedMs: true,
        },
      }),
      this.prisma.usageEvent.findMany({
        where: { day, source: "web" },
        select: { slug: true, surface: true, visitorMarker: true, userMarker: true, effective: true, locale: true },
      }),
      this.prisma.userAttribution.findMany({
        where: { signupDay: day },
        select: {
          userMarker: true, sourceChannel: true, registerMethod: true, utmCampaign: true, landingPath: true,
        },
      }),
      this.prisma.growthEvent.findMany({
        where: { day },
        select: { name: true, visitorMarker: true, slug: true, method: true },
      }),
      this.prisma.accountEvent.findMany({
        where: { day },
        select: { action: true, method: true, success: true, failureReason: true },
      }),
    ]);
    const visitorMarkers = [
      ...usageRows.map((row) => row.visitorMarker),
      ...growthEvents.map((row) => row.visitorMarker),
    ].filter((value): value is string => Boolean(value));
    const names = await this.visitorNames(visitorMarkers);
    const acc: MetricAccumulator = new Map();

    const traffic = new Map<string, {
      dims: [string, string, string, string]; pv: number; engagedMs: number; visitors: Set<string>;
      newVisitors: Set<string>; sessions: Set<string>;
    }>();
    const landing = new Map<string, {
      dims: [string, string, string, string]; pv: number; visitors: Set<string>; newVisitors: Set<string>;
    }>();
    for (const row of pageViews) {
      const channel = row.firstChannel || row.sourceChannel || "unknown";
      const source = row.utmSource || "";
      const medium = row.utmMedium || "";
      const campaign = row.utmCampaign || "";
      const key = `${channel}\u0001${source}\u0001${medium}\u0001${campaign}`;
      let item = traffic.get(key);
      if (!item) {
        item = { dims: [channel, source, medium, campaign], pv: 0, engagedMs: 0, visitors: new Set(), newVisitors: new Set(), sessions: new Set() };
        traffic.set(key, item);
      }
      item.pv += 1;
      item.engagedMs += row.engagedMs;
      item.visitors.add(row.visitorMarker);
      if (row.isNewVisitor) item.newVisitors.add(row.visitorMarker);
      item.sessions.add(row.sessionId);

      const landingPath = row.firstLandingPath || row.pagePath;
      const landingKey = `${channel}\u0001${landingPath}\u0001${row.deviceType || "unknown"}\u0001${row.locale || ""}`;
      let landingItem = landing.get(landingKey);
      if (!landingItem) {
        landingItem = { dims: [channel, landingPath, row.deviceType || "unknown", row.locale || ""], pv: 0, visitors: new Set(), newVisitors: new Set() };
        landing.set(landingKey, landingItem);
      }
      landingItem.pv += 1;
      landingItem.visitors.add(row.visitorMarker);
      if (row.isNewVisitor) landingItem.newVisitors.add(row.visitorMarker);
    }
    for (const item of traffic.values()) {
      addMetric(acc, "traffic", item.dims, "pv", item.pv);
      addMetric(acc, "traffic", item.dims, "engagedMs", item.engagedMs);
      addMetric(acc, "traffic", item.dims, "visitors", item.visitors.size);
      addMetric(acc, "traffic", item.dims, "newVisitors", item.newVisitors.size);
      addMetric(acc, "traffic", item.dims, "returningVisitors", Math.max(0, item.visitors.size - item.newVisitors.size));
      addMetric(acc, "traffic", item.dims, "sessions", item.sessions.size);
    }
    for (const item of landing.values()) {
      addMetric(acc, "landing", item.dims, "pv", item.pv);
      addMetric(acc, "landing", item.dims, "visitors", item.visitors.size);
      addMetric(acc, "landing", item.dims, "newVisitors", item.newVisitors.size);
    }

    const usage = new Map<string, {
      dims: [string, string, string, string]; raw: number; effective: number; visitors: Set<string>; effectiveVisitors: Set<string>;
    }>();
    for (const row of usageRows) {
      const channel = row.visitorMarker ? names.get(row.visitorMarker)?.sourceChannel || "unknown" : "unknown";
      const campaign = row.visitorMarker ? names.get(row.visitorMarker)?.utmCampaign || "" : "";
      const dims: [string, string, string, string] = [channel, campaign, row.slug, row.surface || "other"];
      const key = dims.join("\u0001");
      let item = usage.get(key);
      if (!item) {
        item = { dims, raw: 0, effective: 0, visitors: new Set(), effectiveVisitors: new Set() };
        usage.set(key, item);
      }
      item.raw += 1;
      if (row.effective) item.effective += 1;
      if (row.visitorMarker) {
        item.visitors.add(row.visitorMarker);
        if (row.effective) item.effectiveVisitors.add(row.visitorMarker);
      }
    }
    for (const item of usage.values()) {
      addMetric(acc, "usage", item.dims, "rawCopies", item.raw);
      addMetric(acc, "usage", item.dims, "effectiveCopies", item.effective);
      addMetric(acc, "usage", item.dims, "copyVisitors", item.visitors.size);
      addMetric(acc, "usage", item.dims, "effectiveCopyVisitors", item.effectiveVisitors.size);
    }

    for (const row of signups) {
      addMetric(acc, "signup", [row.sourceChannel, row.registerMethod, row.utmCampaign || "", row.landingPath || ""], "signups", 1);
    }
    for (const row of growthEvents) {
      const channel = row.visitorMarker ? names.get(row.visitorMarker)?.sourceChannel || "unknown" : "unknown";
      addMetric(acc, "event", [row.name, channel, row.slug || "", row.method || ""], "count", 1);
    }
    for (const row of accountEvents) {
      addMetric(acc, "account", [row.action, row.method, row.success ? "1" : "0", row.failureReason || ""], "count", 1);
    }

    // Retention counts active users on this day for cohorts signed up 1, 7, or 30 days earlier.
    for (const offset of RETENTION_OFFSETS) {
      const cohortRows = await this.prisma.userAttribution.findMany({
        where: { signupDay: day - offset },
        select: { userMarker: true, cohortWeek: true, sourceChannel: true, registerMethod: true },
      });
      if (!cohortRows.length) continue;
      const markers = cohortRows.map((row) => row.userMarker);
      const groupKey = new Map<string, string>();
      const groups = new Map<string, { dims: [string, string, string, string]; users: Set<string> }>();
      for (const row of cohortRows) {
        const key = `${row.cohortWeek}\u0001${row.sourceChannel}\u0001${row.registerMethod}`;
        groupKey.set(row.userMarker, key);
        if (!groups.has(key)) groups.set(key, { dims: [String(row.cohortWeek), row.sourceChannel, row.registerMethod, String(offset)], users: new Set() });
        groups.get(key)!.users.add(row.userMarker);
      }
      const activeMarkers = new Set<string>();
      const coreMarkers = new Set<string>();
      for (const part of chunk(markers)) {
        const [pageviews, usageEvents, growth] = await Promise.all([
          this.prisma.pageViewEvent.findMany({ where: { day, userMarker: { in: part } }, select: { userMarker: true } }),
          this.prisma.usageEvent.findMany({
            where: { day, source: "web", effective: true, userMarker: { in: part } },
            select: { userMarker: true },
          }),
          this.prisma.growthEvent.findMany({
            where: { day, name: { in: CORE_EVENTS }, userMarker: { in: part } },
            select: { userMarker: true },
          }),
        ]);
        for (const row of pageviews) if (row.userMarker) activeMarkers.add(row.userMarker);
        for (const row of usageEvents) if (row.userMarker) coreMarkers.add(row.userMarker);
        for (const row of growth) if (row.userMarker) coreMarkers.add(row.userMarker);
      }
      const activeByGroup = new Map<string, number>();
      const coreByGroup = new Map<string, number>();
      for (const marker of activeMarkers) {
        const key = groupKey.get(marker);
        if (key) activeByGroup.set(key, (activeByGroup.get(key) || 0) + 1);
      }
      for (const marker of coreMarkers) {
        const key = groupKey.get(marker);
        if (key) coreByGroup.set(key, (coreByGroup.get(key) || 0) + 1);
      }
      for (const [key, group] of groups) {
        addMetric(acc, "retention", group.dims, "activeUsers", activeByGroup.get(key) || 0);
        addMetric(acc, "retention", group.dims, "coreUsers", coreByGroup.get(key) || 0);
      }
    }

    // Activation is the first effective copy/export within 7 days after signup.
    const candidates = await this.prisma.userAttribution.findMany({
      where: { signupDay: { gte: day - 7, lte: day } },
      select: { userMarker: true, createdAt: true, cohortWeek: true, sourceChannel: true, registerMethod: true },
    });
    if (candidates.length) {
      const markers = candidates.map((row) => row.userMarker);
      const start = dayStartUtc(day);
      const end = dayEndUtc(day);
      const eventsByUser = new Map<string, number[]>();
      for (const part of chunk(markers)) {
        const [usageEvents, growth] = await Promise.all([
          this.prisma.usageEvent.findMany({
            where: { source: "web", effective: true, userMarker: { in: part }, occurredAt: { gte: dayStartUtc(day - 7), lte: end } },
            select: { userMarker: true, occurredAt: true },
          }),
          this.prisma.growthEvent.findMany({
            where: { name: { in: CORE_EVENTS }, userMarker: { in: part }, occurredAt: { gte: dayStartUtc(day - 7), lte: end } },
            select: { userMarker: true, occurredAt: true },
          }),
        ]);
        for (const row of [...usageEvents, ...growth]) {
          if (!row.userMarker) continue;
          const list = eventsByUser.get(row.userMarker) || [];
          list.push(row.occurredAt.getTime());
          eventsByUser.set(row.userMarker, list);
        }
      }
      const activated = new Map<string, { dims: [string, string, string, string]; count: number }>();
      for (const user of candidates) {
        const signupAt = user.createdAt.getTime();
        const activationEnd = signupAt + 7 * DAY_MS;
        const times = (eventsByUser.get(user.userMarker) || [])
          .filter((time) => time >= signupAt && time <= activationEnd)
          .sort((a, b) => a - b);
        if (!times.length) continue;
        const first = times[0];
        // Count each user once, on the day their first activation happened.
        if (first < start.getTime() || first > end.getTime()) continue;
        const key = `${user.cohortWeek}\u0001${user.sourceChannel}\u0001${user.registerMethod}`;
        const existing = activated.get(key);
        if (existing) existing.count += 1;
        else activated.set(key, {
          dims: [String(user.cohortWeek), user.sourceChannel, user.registerMethod, ""],
          count: 1,
        });
      }
      for (const item of activated.values()) addMetric(acc, "activation", item.dims, "activatedUsers", item.count);
    }

    const rows: DailyMetricRow[] = [];
    for (const item of acc.values()) {
      rows.push({
        day, scope: item.scope, dim1: item.dims[0], dim2: item.dims[1], dim3: item.dims[2], dim4: item.dims[3],
        metric: item.metric, value: item.value,
      });
    }
    return rows;
  }

  async rollupDay(day: number): Promise<void> {
    const rows = await this.metricsForDay(day);
    const now = new Date();
    const data = [
      ...rows.map((row) => ({ ...row, updatedAt: now })),
      {
        day, scope: "rollup", dim1: "", dim2: "", dim3: "", dim4: "", metric: "done", value: 1, updatedAt: now,
      },
    ];
    await this.prisma.$transaction(async (tx) => {
      await tx.dailyMetric.deleteMany({ where: { day, scope: { in: ROLLUP_SCOPES } } });
      await tx.dailyMetric.createMany({ data });
    }, { timeout: 30_000 });
  }

  async rollupRange(fromDay: number, toDay: number): Promise<{ fromDay: number; toDay: number; days: number }> {
    const today = beijingDay(Date.now());
    const from = Math.max(fromDay, 0);
    const to = Math.min(toDay, today);
    for (let day = from; day <= to; day++) await this.rollupDay(day);
    return { fromDay: from, toDay: to, days: Math.max(0, to - from + 1) };
  }

  private async ensureRollups(fromDay: number, toDay: number): Promise<void> {
    const today = beijingDay(Date.now());
    const from = Math.max(fromDay, 0);
    const to = Math.min(toDay, today);
    if (from > to) return;
    const existing = await this.prisma.dailyMetric.findMany({
      where: { scope: "rollup", metric: "done", day: { gte: from, lte: to } },
      select: { day: true },
    });
    const have = new Set(existing.map((row) => row.day));
    for (let day = from; day <= to; day++) {
      if (day === today || !have.has(day)) await this.rollupDay(day);
    }
  }

  async rebuild(query: Record<string, unknown>) {
    const range = resolveRange(query);
    const today = beijingDay(Date.now());
    const fromDay = Math.max(range.fromDay, today - 89);
    const toDay = Math.min(range.toDay, today);
    const result = await this.rollupRange(fromDay, toDay);
    return { ok: true, ...result };
  }

  private async trackingStart(): Promise<string | null> {
    const [pageview, usage, visitor, attribution] = await Promise.all([
      this.prisma.pageViewEvent.aggregate({ _min: { day: true } }),
      this.prisma.usageEvent.aggregate({ _min: { day: true } }),
      this.prisma.visitorAttribution.aggregate({ _min: { firstDay: true } }),
      this.prisma.userAttribution.aggregate({ _min: { signupDay: true } }),
    ]);
    const days = [
      pageview._min.day, usage._min.day, visitor._min.firstDay, attribution._min.signupDay,
    ].filter((value): value is number => typeof value === "number");
    return days.length ? dayIso(Math.min(...days)) : null;
  }

  private async series(fromDay: number, toDay: number) {
    const rows = await this.prisma.dailyMetric.findMany({
      where: { day: { gte: fromDay, lte: toDay }, scope: { in: ["traffic", "usage", "signup", "activation"] } },
      select: { day: true, scope: true, metric: true, value: true },
    });
    const map = new Map<number, {
      day: number; date: string; visitors: number; newVisitors: number; pv: number; sessions: number;
      rawCopies: number; effectiveCopies: number; signups: number; activatedUsers: number;
    }>();
    for (let day = fromDay; day <= toDay; day++) {
      map.set(day, {
        day, date: dayIso(day), visitors: 0, newVisitors: 0, pv: 0, sessions: 0,
        rawCopies: 0, effectiveCopies: 0, signups: 0, activatedUsers: 0,
      });
    }
    for (const row of rows) {
      const item = map.get(row.day);
      if (!item) continue;
      if (row.scope === "traffic") {
        if (row.metric === "visitors") item.visitors += row.value;
        else if (row.metric === "newVisitors") item.newVisitors += row.value;
        else if (row.metric === "pv") item.pv += row.value;
        else if (row.metric === "sessions") item.sessions += row.value;
      } else if (row.scope === "usage") {
        if (row.metric === "rawCopies") item.rawCopies += row.value;
        else if (row.metric === "effectiveCopies") item.effectiveCopies += row.value;
      } else if (row.scope === "signup" && row.metric === "signups") {
        item.signups += row.value;
      } else if (row.scope === "activation" && row.metric === "activatedUsers") {
        item.activatedUsers += row.value;
      }
    }
    return Array.from(map.values());
  }

  private async keyEvents(fromDay: number, toDay: number) {
    const rows = await this.prisma.dailyMetric.findMany({
      where: { day: { gte: fromDay, lte: toDay }, scope: { in: ["event", "account"] } },
      select: { scope: true, dim1: true, dim2: true, dim3: true, dim4: true, value: true },
    });
    const events = new Map<string, number>();
    const accounts = new Map<string, { action: string; method: string; success: boolean; failureReason: string; count: number }>();
    for (const row of rows) {
      if (row.scope === "event") {
        events.set(row.dim1, (events.get(row.dim1) || 0) + row.value);
      } else {
        const key = [row.dim1, row.dim2, row.dim3, row.dim4].join("\u0001");
        const existing = accounts.get(key);
        if (existing) existing.count += row.value;
        else accounts.set(key, { action: row.dim1, method: row.dim2, success: row.dim3 === "1", failureReason: row.dim4, count: row.value });
      }
    }
    return {
      events: Array.from(events.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      accounts: Array.from(accounts.values()).sort((a, b) => b.count - a.count),
    };
  }

  private async cohorts(range: ResolvedRange) {
    const weeks: number[] = [];
    for (let week = weekStart(range.fromDay); week <= weekStart(range.toDay); week += 7) weeks.push(week);
    const weekSet = new Set(weeks);
    const weekStrings = weeks.map(String);
    const [signupRows, retentionRows, activationRows] = await Promise.all([
      this.prisma.dailyMetric.findMany({
        where: { scope: "signup", metric: "signups", day: { gte: weeks[0], lte: weeks[weeks.length - 1] + 6 } },
        select: { day: true, dim1: true, dim2: true, value: true },
      }),
      this.prisma.dailyMetric.findMany({
        where: { scope: "retention", dim1: { in: weekStrings }, metric: { in: ["activeUsers", "coreUsers"] } },
        select: { dim1: true, dim2: true, dim3: true, dim4: true, metric: true, value: true },
      }),
      this.prisma.dailyMetric.findMany({
        where: { scope: "activation", dim1: { in: weekStrings }, metric: "activatedUsers" },
        select: { dim1: true, dim2: true, dim3: true, value: true },
      }),
    ]);
    const map = new Map<string, {
      cohortWeek: number; cohortLabel: string; channel: string; method: string; size: number;
      activated: number; d1Users: number; d7Users: number; d30Users: number;
      d1Core: number; d7Core: number; d30Core: number;
    }>();
    for (const row of signupRows) {
      const week = weekStart(row.day);
      if (!weekSet.has(week)) continue;
      const key = `${week}\u0001${row.dim1}\u0001${row.dim2}`;
      let item = map.get(key);
      if (!item) {
        item = {
          cohortWeek: week, cohortLabel: dayIso(week), channel: row.dim1, method: row.dim2, size: 0,
          activated: 0, d1Users: 0, d7Users: 0, d30Users: 0, d1Core: 0, d7Core: 0, d30Core: 0,
        };
        map.set(key, item);
      }
      item.size += row.value;
    }
    for (const row of retentionRows) {
      const week = Number(row.dim1);
      const item = map.get(`${week}\u0001${row.dim2}\u0001${row.dim3}`);
      if (!item) continue;
      const offset = Number(row.dim4);
      if (row.metric === "activeUsers") {
        if (offset === 1) item.d1Users += row.value;
        else if (offset === 7) item.d7Users += row.value;
        else if (offset === 30) item.d30Users += row.value;
      } else if (row.metric === "coreUsers") {
        if (offset === 1) item.d1Core += row.value;
        else if (offset === 7) item.d7Core += row.value;
        else if (offset === 30) item.d30Core += row.value;
      }
    }
    for (const row of activationRows) {
      const week = Number(row.dim1);
      const item = map.get(`${week}\u0001${row.dim2}\u0001${row.dim3}`);
      if (item) item.activated += row.value;
    }
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        activationRate: percent(item.activated, item.size),
        d1Rate: percent(item.d1Users, item.size),
        d7Rate: percent(item.d7Users, item.size),
        d30Rate: percent(item.d30Users, item.size),
        d1CoreRate: percent(item.d1Core, item.size),
        d7CoreRate: percent(item.d7Core, item.size),
        d30CoreRate: percent(item.d30Core, item.size),
      }))
      .sort((a, b) => b.cohortWeek - a.cohortWeek || b.size - a.size)
      .slice(0, 200);
  }

  private async coreEventsForUsers(markers: string[], from: Date, to: Date) {
    const result: { userMarker: string; occurredAt: Date }[] = [];
    for (const part of chunk(markers)) {
      const [usage, growth] = await Promise.all([
        this.prisma.usageEvent.findMany({
          where: { source: "web", effective: true, userMarker: { in: part }, occurredAt: { gte: from, lte: to } },
          select: { userMarker: true, occurredAt: true },
        }),
        this.prisma.growthEvent.findMany({
          where: { name: { in: CORE_EVENTS }, userMarker: { in: part }, occurredAt: { gte: from, lte: to } },
          select: { userMarker: true, occurredAt: true },
        }),
      ]);
      for (const row of [...usage, ...growth]) if (row.userMarker) result.push({ userMarker: row.userMarker, occurredAt: row.occurredAt });
    }
    return result;
  }

  private async coreEventsForVisitors(markers: string[], from: Date, to: Date) {
    const result: { visitorMarker: string; occurredAt: Date }[] = [];
    for (const part of chunk(markers)) {
      const [usage, growth] = await Promise.all([
        this.prisma.usageEvent.findMany({
          where: { source: "web", visitorMarker: { in: part }, occurredAt: { gte: from, lte: to } },
          select: { visitorMarker: true, occurredAt: true },
        }),
        this.prisma.growthEvent.findMany({
          where: { name: { in: CORE_EVENTS }, visitorMarker: { in: part }, occurredAt: { gte: from, lte: to } },
          select: { visitorMarker: true, occurredAt: true },
        }),
      ]);
      for (const row of [...usage, ...growth]) if (row.visitorMarker) result.push({ visitorMarker: row.visitorMarker, occurredAt: row.occurredAt });
    }
    return result;
  }

  private async liveSummary(fromDay: number, toDay: number) {
    const [traffic] = await this.sql<Record<string, unknown>>(
      `SELECT COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors,
       COUNT(DISTINCT "sessionId") AS sessions, COALESCE(SUM("engagedMs"), 0) AS engagedMs
       FROM "PageViewEvent" WHERE "day" BETWEEN ? AND ?`,
      fromDay, toDay,
    );
    const [usage] = await this.sql<Record<string, unknown>>(
      `SELECT COUNT(*) AS rawCopies, COALESCE(SUM(CASE WHEN "effective" = 1 THEN 1 ELSE 0 END), 0) AS effectiveCopies,
       COUNT(DISTINCT "visitorMarker") AS copyVisitors
       FROM "UsageEvent" WHERE "day" BETWEEN ? AND ? AND "source" = 'web'`,
      fromDay, toDay,
    );
    const [signup] = await this.sql<Record<string, unknown>>(
      `SELECT COUNT(*) AS signups FROM "UserAttribution" WHERE "signupDay" BETWEEN ? AND ?`,
      fromDay, toDay,
    );
    const visitors = asNumber(traffic?.visitors);
    const newVisitors = asNumber(traffic?.newVisitors);
    return {
      visitors,
      newVisitors,
      returningVisitors: Math.max(0, visitors - newVisitors),
      sessions: asNumber(traffic?.sessions),
      pageViews: asNumber(traffic?.pv),
      engagedMs: asNumber(traffic?.engagedMs),
      webCopies: asNumber(usage?.rawCopies),
      effectiveWebCopies: asNumber(usage?.effectiveCopies),
      copyVisitors: asNumber(usage?.copyVisitors),
      signups: asNumber(signup?.signups),
    };
  }

  private channelSummary(rows: DailyMetricRow[]) {
    const map = new Map<string, {
      channel: string; visitors: number; newVisitors: number; returningVisitors: number; sessions: number;
      pageViews: number; engagedMs: number; rawCopies: number; effectiveCopies: number; copyVisitors: number; signups: number;
    }>();
    const get = (channel: string) => {
      let item = map.get(channel);
      if (!item) {
        item = {
          channel, visitors: 0, newVisitors: 0, returningVisitors: 0, sessions: 0,
          pageViews: 0, engagedMs: 0, rawCopies: 0, effectiveCopies: 0, copyVisitors: 0, signups: 0,
        };
        map.set(channel, item);
      }
      return item;
    };
    for (const row of rows) {
      if (row.scope === "traffic") {
        const item = get(row.dim1);
        if (row.metric === "visitors") item.visitors += row.value;
        else if (row.metric === "newVisitors") item.newVisitors += row.value;
        else if (row.metric === "returningVisitors") item.returningVisitors += row.value;
        else if (row.metric === "sessions") item.sessions += row.value;
        else if (row.metric === "pv") item.pageViews += row.value;
        else if (row.metric === "engagedMs") item.engagedMs += row.value;
      } else if (row.scope === "usage") {
        const item = get(row.dim1);
        if (row.metric === "rawCopies") item.rawCopies += row.value;
        else if (row.metric === "effectiveCopies") item.effectiveCopies += row.value;
        else if (row.metric === "copyVisitors") item.copyVisitors += row.value;
      } else if (row.scope === "signup" && row.metric === "signups") {
        get(row.dim1).signups += row.value;
      }
    }
    return Array.from(map.values()).map((item) => ({
      ...item,
      copyRate: percent(item.copyVisitors, item.visitors),
      signupRate: percent(item.signups, item.visitors),
    })).sort((a, b) => b.visitors - a.visitors || b.signups - a.signups);
  }

  private async aggregateReport(range: ResolvedRange) {
    const rows = await this.prisma.dailyMetric.findMany({
      where: { day: { gte: range.fromDay, lte: range.toDay }, scope: { in: ["traffic", "landing", "usage", "signup", "activation"] } },
      select: { day: true, scope: true, dim1: true, dim2: true, dim3: true, dim4: true, metric: true, value: true },
    });
    const total = {
      visitors: 0, newVisitors: 0, returningVisitors: 0, sessions: 0, pageViews: 0, engagedMs: 0,
      webCopies: 0, effectiveWebCopies: 0, copyVisitors: 0, signups: 0, activatedUsers: 0,
    };
    for (const row of rows) {
      if (row.scope === "traffic") {
        if (row.metric === "visitors") total.visitors += row.value;
        else if (row.metric === "newVisitors") total.newVisitors += row.value;
        else if (row.metric === "returningVisitors") total.returningVisitors += row.value;
        else if (row.metric === "sessions") total.sessions += row.value;
        else if (row.metric === "pv") total.pageViews += row.value;
        else if (row.metric === "engagedMs") total.engagedMs += row.value;
      } else if (row.scope === "usage") {
        if (row.metric === "rawCopies") total.webCopies += row.value;
        else if (row.metric === "effectiveCopies") total.effectiveWebCopies += row.value;
        else if (row.metric === "copyVisitors") total.copyVisitors += row.value;
      } else if (row.scope === "signup" && row.metric === "signups") {
        total.signups += row.value;
      } else if (row.scope === "activation" && row.metric === "activatedUsers") {
        total.activatedUsers += row.value;
      }
    }
    const channels = this.channelSummary(rows);
    const campaignsMap = new Map<string, {
      channel: string; source: string; medium: string; campaign: string; visitors: number; sessions: number;
      pageViews: number; effectiveCopies: number; signups: number;
    }>();
    const getCampaign = (channel: string, source: string, medium: string, campaign: string) => {
      const key = `${channel}\u0001${campaign}`;
      let item = campaignsMap.get(key);
      if (!item) {
        item = { channel, source, medium, campaign, visitors: 0, sessions: 0, pageViews: 0, effectiveCopies: 0, signups: 0 };
        campaignsMap.set(key, item);
      }
      return item;
    };
    const landingMap = new Map<string, { channel: string; landing: string; deviceType: string; locale: string; visitors: number; newVisitors: number; pageViews: number }>();
    const getLanding = (channel: string, landing: string, deviceType: string, locale: string) => {
      const key = [channel, landing, deviceType, locale].join("\u0001");
      let item = landingMap.get(key);
      if (!item) {
        item = { channel, landing, deviceType, locale, visitors: 0, newVisitors: 0, pageViews: 0 };
        landingMap.set(key, item);
      }
      return item;
    };
    for (const row of rows) {
      if (row.scope === "traffic") {
        const item = getCampaign(row.dim1, row.dim2, row.dim3, row.dim4);
        if (row.metric === "visitors") item.visitors += row.value;
        else if (row.metric === "sessions") item.sessions += row.value;
        else if (row.metric === "pv") item.pageViews += row.value;
      } else if (row.scope === "usage") {
        const item = getCampaign(row.dim1, "", "", row.dim2);
        if (row.metric === "effectiveCopies") item.effectiveCopies += row.value;
      } else if (row.scope === "signup" && row.metric === "signups") {
        getCampaign(row.dim1, "", "", row.dim3).signups += row.value;
      } else if (row.scope === "landing") {
        const item = getLanding(row.dim1, row.dim2, row.dim3, row.dim4);
        if (row.metric === "visitors") item.visitors += row.value;
        else if (row.metric === "newVisitors") item.newVisitors += row.value;
        else if (row.metric === "pv") item.pageViews += row.value;
      }
    }
    const campaigns = Array.from(campaignsMap.values())
      .filter((item) => item.source || item.medium || item.campaign)
      .sort((a, b) => b.visitors - a.visitors || b.sessions - a.sessions)
      .slice(0, 60);
    const landings = Array.from(landingMap.values())
      .sort((a, b) => b.visitors - a.visitors || b.pageViews - a.pageViews)
      .slice(0, 60);
    const cohortRows = await this.cohorts(range);
    const activatedUsers = cohortRows.reduce((sum, row) => sum + row.activated, 0);
    return {
      metrics: {
        ...total,
        activatedUsers,
        copyRate: percent(total.copyVisitors, total.visitors),
        signupRate: percent(total.signups, total.visitors),
      },
      previous: await this.previousAggregate(range),
      funnel: null,
      channels,
      campaigns,
      landings,
    };
  }

  private async previousAggregate(range: ResolvedRange) {
    if (range.prevFromDay === null || range.prevToDay === null) return null;
    const rows = await this.prisma.dailyMetric.findMany({
      where: { day: { gte: range.prevFromDay, lte: range.prevToDay }, scope: { in: ["traffic", "usage", "signup"] } },
      select: { scope: true, metric: true, value: true },
    });
    const result = { visitors: 0, sessions: 0, effectiveWebCopies: 0, signups: 0 };
    for (const row of rows) {
      if (row.scope === "traffic" && row.metric === "visitors") result.visitors += row.value;
      else if (row.scope === "traffic" && row.metric === "sessions") result.sessions += row.value;
      else if (row.scope === "usage" && row.metric === "effectiveCopies") result.effectiveWebCopies += row.value;
      else if (row.scope === "signup" && row.metric === "signups") result.signups += row.value;
    }
    return result;
  }

  private async liveReport(range: ResolvedRange, cutoffDay: number) {
    const from = range.fromDay;
    const to = range.toDay;
    const [trafficTotal] = await this.sql<Record<string, unknown>>(
      `SELECT COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors,
       COUNT(DISTINCT "sessionId") AS sessions, COALESCE(SUM("engagedMs"), 0) AS engagedMs
       FROM "PageViewEvent" WHERE "day" BETWEEN ? AND ?`,
      from, to,
    );
    const channelTraffic = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(NULLIF("firstChannel", ''), "sourceChannel", 'unknown') AS channel,
       COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors,
       COUNT(DISTINCT "sessionId") AS sessions, COALESCE(SUM("engagedMs"), 0) AS engagedMs
       FROM "PageViewEvent" WHERE "day" BETWEEN ? AND ? GROUP BY 1`,
      from, to,
    );
    const campaignTraffic = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(NULLIF("firstChannel", ''), "sourceChannel", 'unknown') AS channel,
       COALESCE("utmSource", '') AS source, COALESCE("utmMedium", '') AS medium, COALESCE("utmCampaign", '') AS campaign,
       COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors, COUNT(DISTINCT "sessionId") AS sessions
       FROM "PageViewEvent" WHERE "day" BETWEEN ? AND ? GROUP BY 1, 2, 3, 4`,
      from, to,
    );
    const landingTraffic = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(NULLIF("firstChannel", ''), "sourceChannel", 'unknown') AS channel,
       COALESCE(NULLIF("firstLandingPath", ''), "pagePath") AS landing,
       COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors
       FROM "PageViewEvent" WHERE "day" BETWEEN ? AND ? GROUP BY 1, 2`,
      from, to,
    );
    const usageRows = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(va."sourceChannel", 'unknown') AS channel, COALESCE(va."utmCampaign", '') AS campaign,
       u."slug" AS slug, COALESCE(u."surface", 'other') AS surface,
       COUNT(*) AS rawCopies, COALESCE(SUM(CASE WHEN u."effective" = 1 THEN 1 ELSE 0 END), 0) AS effectiveCopies,
       COUNT(DISTINCT u."visitorMarker") AS copyVisitors
       FROM "UsageEvent" u LEFT JOIN "VisitorAttribution" va ON va."visitorMarker" = u."visitorMarker"
       WHERE u."day" BETWEEN ? AND ? AND u."source" = 'web' GROUP BY 1, 2, 3, 4`,
      from, to,
    );
    const usageTotalRows = await this.sql<Record<string, unknown>>(
      `SELECT COUNT(*) AS rawCopies, COALESCE(SUM(CASE WHEN "effective" = 1 THEN 1 ELSE 0 END), 0) AS effectiveCopies,
       COUNT(DISTINCT "visitorMarker") AS copyVisitors
       FROM "UsageEvent" WHERE "day" BETWEEN ? AND ? AND "source" = 'web'`,
      from, to,
    );
    const usageByChannel = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(va."sourceChannel", 'unknown') AS channel, COUNT(DISTINCT u."visitorMarker") AS copyVisitors
       FROM "UsageEvent" u LEFT JOIN "VisitorAttribution" va ON va."visitorMarker" = u."visitorMarker"
       WHERE u."day" BETWEEN ? AND ? AND u."source" = 'web' GROUP BY 1`,
      from, to,
    );
    const signupRows = await this.sql<Record<string, unknown>>(
      `SELECT "sourceChannel" AS channel, "registerMethod" AS method, COALESCE("utmCampaign", '') AS campaign,
       COALESCE("landingPath", '') AS landing, COUNT(*) AS signups
       FROM "UserAttribution" WHERE "signupDay" BETWEEN ? AND ? GROUP BY 1, 2, 3, 4`,
      from, to,
    );
    const signups = await this.prisma.userAttribution.findMany({
      where: { signupDay: { gte: from, lte: to } },
      select: { userMarker: true, visitorMarker: true, createdAt: true },
    });
    const coreVisitorRows = await this.sql<{ visitorMarker: string | null }>(
      `SELECT DISTINCT "visitorMarker" FROM "UsageEvent"
       WHERE "day" BETWEEN ? AND ? AND "source" = 'web' AND "visitorMarker" IS NOT NULL
       UNION SELECT DISTINCT "visitorMarker" FROM "GrowthEvent"
       WHERE "day" BETWEEN ? AND ? AND "name" IN ('export', 'copy_link') AND "visitorMarker" IS NOT NULL`,
      from, to, from, to,
    );
    const coreVisitors = new Set(coreVisitorRows.map((row) => row.visitorMarker).filter((value): value is string => Boolean(value)));

    const activated = new Set<string>();
    if (signups.length) {
      const minSignup = new Date(Math.min(...signups.map((row) => row.createdAt.getTime())));
      const maxSignup = new Date(Math.max(...signups.map((row) => row.createdAt.getTime())) + 7 * DAY_MS);
      const events = await this.coreEventsForUsers(signups.map((row) => row.userMarker), minSignup, maxSignup);
      const timesByUser = new Map<string, number[]>();
      for (const event of events) {
        const list = timesByUser.get(event.userMarker) || [];
        list.push(event.occurredAt.getTime());
        timesByUser.set(event.userMarker, list);
      }
      for (const signup of signups) {
        const signupAt = signup.createdAt.getTime();
        const endAt = signupAt + 7 * DAY_MS;
        const first = (timesByUser.get(signup.userMarker) || [])
          .filter((time) => time >= signupAt && time <= endAt)
          .sort((a, b) => a - b)[0];
        if (first !== undefined) activated.add(signup.userMarker);
      }
    }
    let coreToRegisterSignups = signups.filter(() => false);
    const visitorMarkers = signups
      .map((row) => row.visitorMarker)
      .filter((value): value is string => Boolean(value));
    if (visitorMarkers.length) {
      const rangeStart = dayStartUtc(from);
      const rangeEnd = dayEndUtc(to);
      const events = await this.coreEventsForVisitors(visitorMarkers, rangeStart, rangeEnd);
      const timesByVisitor = new Map<string, number[]>();
      for (const event of events) {
        const list = timesByVisitor.get(event.visitorMarker) || [];
        list.push(event.occurredAt.getTime());
        timesByVisitor.set(event.visitorMarker, list);
      }
      coreToRegisterSignups = signups.filter((row) => {
        if (!row.visitorMarker) return false;
        const signupAt = row.createdAt.getTime();
        return (timesByVisitor.get(row.visitorMarker) || []).some(
          (time) => time >= rangeStart.getTime() && time < signupAt,
        );
      });
    }
    const activatedAfterCore = coreToRegisterSignups.filter((row) => activated.has(row.userMarker)).length;

    const totalUsage = usageTotalRows[0] ?? {};
    const visitors = asNumber(trafficTotal?.visitors);
    const newVisitors = asNumber(trafficTotal?.newVisitors);
    const metrics = {
      visitors,
      newVisitors,
      returningVisitors: Math.max(0, visitors - newVisitors),
      sessions: asNumber(trafficTotal?.sessions),
      pageViews: asNumber(trafficTotal?.pv),
      engagedMs: asNumber(trafficTotal?.engagedMs),
      webCopies: asNumber(totalUsage.rawCopies),
      effectiveWebCopies: asNumber(totalUsage.effectiveCopies),
      copyVisitors: asNumber(totalUsage.copyVisitors),
      signups: signups.length,
      registeredAfterCore: coreToRegisterSignups.length,
      activatedUsers: activated.size,
      activatedAfterCore,
      copyRate: percent(asNumber(totalUsage.copyVisitors), visitors),
      signupRate: percent(signups.length, visitors),
    };
    const funnel = {
      exact: true,
      steps: [
        { key: "visitors", value: visitors },
        { key: "core_action", value: coreVisitors.size },
        { key: "register", value: coreToRegisterSignups.length },
        { key: "activated", value: activatedAfterCore },
      ],
    };

    const channels = new Map<string, {
      channel: string; visitors: number; newVisitors: number; returningVisitors: number; sessions: number;
      pageViews: number; engagedMs: number; rawCopies: number; effectiveCopies: number; copyVisitors: number; signups: number;
    }>();
    const getChannel = (channel: string) => {
      let item = channels.get(channel);
      if (!item) {
        item = {
          channel, visitors: 0, newVisitors: 0, returningVisitors: 0, sessions: 0,
          pageViews: 0, engagedMs: 0, rawCopies: 0, effectiveCopies: 0, copyVisitors: 0, signups: 0,
        };
        channels.set(channel, item);
      }
      return item;
    };
    for (const row of channelTraffic) {
      const item = getChannel(String(row.channel ?? "unknown"));
      const channelVisitors = asNumber(row.visitors);
      const channelNew = asNumber(row.newVisitors);
      item.visitors += channelVisitors;
      item.newVisitors += channelNew;
      item.returningVisitors += Math.max(0, channelVisitors - channelNew);
      item.sessions += asNumber(row.sessions);
      item.pageViews += asNumber(row.pv);
      item.engagedMs += asNumber(row.engagedMs);
    }
    for (const row of usageRows) {
      const item = getChannel(String(row.channel ?? "unknown"));
      item.rawCopies += asNumber(row.rawCopies);
      item.effectiveCopies += asNumber(row.effectiveCopies);
    }
    for (const row of usageByChannel) {
      getChannel(String(row.channel ?? "unknown")).copyVisitors += asNumber(row.copyVisitors);
    }
    for (const row of signupRows) {
      getChannel(String(row.channel ?? "unknown")).signups += asNumber(row.signups);
    }
    const channelList = Array.from(channels.values()).map((item) => ({
      ...item,
      copyRate: percent(item.copyVisitors, item.visitors),
      signupRate: percent(item.signups, item.visitors),
    })).sort((a, b) => b.visitors - a.visitors || b.signups - a.signups);

    const campaignMap = new Map<string, {
      channel: string; source: string; medium: string; campaign: string; visitors: number; sessions: number;
      pageViews: number; effectiveCopies: number; signups: number;
    }>();
    const getCampaign = (channel: string, source: string, medium: string, campaign: string) => {
      const key = `${channel}\u0001${campaign}`;
      let item = campaignMap.get(key);
      if (!item) {
        item = { channel, source, medium, campaign, visitors: 0, sessions: 0, pageViews: 0, effectiveCopies: 0, signups: 0 };
        campaignMap.set(key, item);
      }
      return item;
    };
    for (const row of campaignTraffic) {
      const item = getCampaign(String(row.channel ?? "unknown"), String(row.source ?? ""), String(row.medium ?? ""), String(row.campaign ?? ""));
      item.visitors += asNumber(row.visitors);
      item.sessions += asNumber(row.sessions);
      item.pageViews += asNumber(row.pv);
    }
    for (const row of usageRows) {
      getCampaign(String(row.channel ?? "unknown"), "", "", String(row.campaign ?? "")).effectiveCopies += asNumber(row.effectiveCopies);
    }
    for (const row of signupRows) {
      getCampaign(String(row.channel ?? "unknown"), "", "", String(row.campaign ?? "")).signups += asNumber(row.signups);
    }
    const campaigns = Array.from(campaignMap.values())
      .filter((item) => item.source || item.medium || item.campaign)
      .sort((a, b) => b.visitors - a.visitors || b.sessions - a.sessions)
      .slice(0, 60);

    const landingMap = new Map<string, { channel: string; landing: string; visitors: number; newVisitors: number; pageViews: number }>();
    for (const row of landingTraffic) {
      const channel = String(row.channel ?? "unknown");
      const landing = String(row.landing ?? "/");
      const key = `${channel}\u0001${landing}`;
      let item = landingMap.get(key);
      if (!item) {
        item = { channel, landing, visitors: 0, newVisitors: 0, pageViews: 0 };
        landingMap.set(key, item);
      }
      item.visitors += asNumber(row.visitors);
      item.newVisitors += asNumber(row.newVisitors);
      item.pageViews += asNumber(row.pv);
    }
    const landings = Array.from(landingMap.values())
      .sort((a, b) => b.visitors - a.visitors || b.pageViews - a.pageViews)
      .slice(0, 60);

    const previous = range.prevFromDay !== null && range.prevToDay !== null && range.prevFromDay >= cutoffDay
      ? await this.liveSummary(range.prevFromDay, range.prevToDay)
      : await this.previousAggregate(range);
    return { metrics, previous, funnel, channels: channelList, campaigns, landings };
  }

  async report(query: Record<string, unknown>) {
    const range = resolveRange(query);
    const today = beijingDay(Date.now());
    const cutoffDay = today - 89;
    await this.ensureRollups(cutoffDay, today);
    const live = range.fromDay >= cutoffDay;
    const body = live ? await this.liveReport(range, cutoffDay) : await this.aggregateReport(range);
    const [series, keyEvents, cohorts, trackingStart] = await Promise.all([
      this.series(range.fromDay, range.toDay),
      this.keyEvents(range.fromDay, range.toDay),
      this.cohorts(range),
      this.trackingStart(),
    ]);
    return {
      range: {
        preset: range.preset, from: range.from, to: range.to, fromDay: range.fromDay, toDay: range.toDay,
        days: range.days, isAll: range.isAll,
      },
      liveDetail: live,
      visitorBasis: live ? "unique" : "daily-sum",
      detailRetentionDays: 90,
      trackingStart,
      generatedAt: new Date().toISOString(),
      ...body,
      series,
      keyEvents,
      cohorts,
    };
  }
}
