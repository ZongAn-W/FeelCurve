import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { PageViewEvent, Prisma } from "@prisma/client";
import { isUUID } from "class-validator";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { assertKnownQuery, resolveRange, dayIso, type ResolvedRange } from "../admin/range";
import { overviewHistory, sortOverviewReasons } from "../admin/overview-history";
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
import { collectionStart as resolveCollectionStart, markCollectionStart } from "./tracking-start";
import { isAutomated } from "./ua";

const MAX_PENDING = 128;
const EVENT_RATE_PER_MINUTE = 240;
const CORE_EVENTS = ["export", "copy_link"];
const RETENTION_OFFSETS = [1, 7, 30] as const;
const ROLLUP_SCOPES = ["traffic", "trafficTotal", "channelTotal", "landing", "usage", "signup", "event", "account", "rollup", "campaign", "copyVisitors", "signupVisitors", "overview"];
const AUTH_PROMPT_TARGETS = ["favorite", "like", "login", "register"];
const EXPORT_METHODS = ["markdown", "json", "code", "link"];
const SEARCH_METHODS = ["query", "category", "filter", "sort"];

// Old events identify the browser tab. Resolve those to the visit active at
// the event time, just as the page report does. New events store the visit ID.
const VISITS = `SELECT p.visitorMarker, p.occurredAt, p.isNewVisitor, p.sourceChannel, p.firstChannel,
         p.utmSource, p.utmMedium, p.utmCampaign, p.pagePath, p.firstLandingPath,
         p.deviceType, p.locale, p.engagedMs, COALESCE(v.id, p.sessionId) AS visitId
  FROM PageViewEvent p
  LEFT JOIN VisitSession v ON v.sessionMarker = p.sessionId AND v.visitorMarker = p.visitorMarker
    AND p.occurredAt BETWEEN v.startedAt AND v.lastActivityAt
  WHERE p.day BETWEEN ? AND ?`;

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
        await markCollectionStart(tx, day);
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
        await markCollectionStart(tx, day);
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
      await markCollectionStart(this.prisma, beijingDay(now.getTime()));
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

  private async visitorNames(markers: string[]) {
    const map = new Map<string, { sourceChannel: string; utmCampaign: string | null; utmSource: string | null; utmMedium: string | null }>();
    const unique = Array.from(new Set(markers.filter(Boolean)));
    for (const part of chunk(unique)) {
      const rows = await this.prisma.visitorAttribution.findMany({
        where: { visitorMarker: { in: part } },
        select: { visitorMarker: true, sourceChannel: true, utmCampaign: true, utmSource: true, utmMedium: true },
      });
      for (const row of rows) map.set(row.visitorMarker, row);
    }
    return map;
  }

  private async metricsForDay(day: number): Promise<DailyMetricRow[]> {
    const [pageViews, usageRows, signups, growthEvents, accountEvents, mcp] = await Promise.all([
      this.sql<Pick<PageViewEvent,
        "pagePath" | "occurredAt" | "visitorMarker" | "sourceChannel" | "firstChannel" | "utmSource" | "utmMedium" |
        "utmCampaign" | "firstLandingPath" | "deviceType" | "locale" | "isNewVisitor" | "engagedMs"
      > & { visitId: string }>(VISITS, day, day),
      this.prisma.usageEvent.findMany({
        where: { day, source: "web" },
        select: { slug: true, surface: true, visitorMarker: true, userMarker: true, effective: true, locale: true },
      }),
      this.prisma.userAttribution.findMany({
        where: { signupDay: day },
        select: {
          userMarker: true, visitorMarker: true, createdAt: true, sourceChannel: true, registerMethod: true, utmCampaign: true, utmSource: true, utmMedium: true, landingPath: true,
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
      this.prisma.usageEvent.groupBy({ by: ["effective"], where: { day, source: "mcp" }, _count: { _all: true } }),
    ]);
    const visitorMarkers = [
      ...usageRows.map((row) => row.visitorMarker),
      ...growthEvents.map((row) => row.visitorMarker),
    ].filter((value): value is string => Boolean(value));
    const names = await this.visitorNames(visitorMarkers);
    const acc: MetricAccumulator = new Map();
    // Distinguish zero MCP fetches from archives created before MCP totals were retained.
    addMetric(acc, "overview", ["", "", "", ""], "complete", 1);
    for (const row of mcp) {
      addMetric(acc, "overview", ["", "", "", ""], "mcpRaw", row._count._all);
      if (row.effective) addMetric(acc, "overview", ["", "", "", ""], "mcpEffective", row._count._all);
    }

    const firstSeen = new Map<string, { time: number; channel: string }>();
    const visitorsByChannel = new Map<string, Set<string>>();
    const traffic = new Map<string, {
      dims: [string, string, string, string]; pv: number; engagedMs: number; visitors: Set<string>;
      newVisitors: Set<string>; sessions: Set<string>;
    }>();
    const channelTraffic = new Map<string, {
      pv: number; engagedMs: number; visitors: Set<string>; newVisitors: Set<string>; sessions: Set<string>;
    }>();
    const trafficTotal = {
      pv: 0, engagedMs: 0, visitors: new Set<string>(), newVisitors: new Set<string>(), sessions: new Set<string>(),
    };
    const landing = new Map<string, {
      dims: [string, string, string, string]; pv: number; visitors: Set<string>; newVisitors: Set<string>;
    }>();
    for (const row of pageViews) {
      const channel = row.firstChannel || row.sourceChannel || "unknown";
      const source = row.utmSource || "";
      const medium = row.utmMedium || "";
      const campaign = row.utmCampaign || "";
      // Page views retain first-touch metadata when the original attribution expires.
      const time = row.occurredAt.getTime();
      if (time < (firstSeen.get(row.visitorMarker)?.time ?? Infinity)) {
        firstSeen.set(row.visitorMarker, { time, channel });
      }
      const channelVisitors = visitorsByChannel.get(channel) ?? new Set<string>();
      channelVisitors.add(row.visitorMarker);
      visitorsByChannel.set(channel, channelVisitors);
      names.set(row.visitorMarker, {
        sourceChannel: channel, utmSource: row.utmSource, utmMedium: row.utmMedium, utmCampaign: row.utmCampaign,
      });
      const key = `${channel}\u0001${source}\u0001${medium}\u0001${campaign}`;
      let item = traffic.get(key);
      if (!item) {
        item = { dims: [channel, source, medium, campaign], pv: 0, engagedMs: 0, visitors: new Set(), newVisitors: new Set(), sessions: new Set() };
        traffic.set(key, item);
      }
      item.pv += 1;
      item.engagedMs += asNumber(row.engagedMs);
      item.visitors.add(row.visitorMarker);
      if (row.isNewVisitor) item.newVisitors.add(row.visitorMarker);
      item.sessions.add(row.visitId);

      const landingPath = row.firstLandingPath || row.pagePath;
      // Landing visitors are defined by first-touch channel and landing page.
      // Device and locale may change between visits and must not split a
      // visitor into several groups; they remain available on traffic rows.
      const landingKey = `${channel}\u0001${landingPath}`;
      let landingItem = landing.get(landingKey);
      if (!landingItem) {
        landingItem = { dims: [channel, landingPath, "", ""], pv: 0, visitors: new Set(), newVisitors: new Set() };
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
      // Campaign rows overlap: one visitor or session can appear in several
      // UTM groups. Keep the distinct daily totals separately for reports that
      // aggregate summaries instead of retained detail.
      let channel = channelTraffic.get(item.dims[0]);
      if (!channel) {
        channel = { pv: 0, engagedMs: 0, visitors: new Set(), newVisitors: new Set(), sessions: new Set() };
        channelTraffic.set(item.dims[0], channel);
      }
      channel.pv += item.pv;
      channel.engagedMs += item.engagedMs;
      trafficTotal.pv += item.pv;
      trafficTotal.engagedMs += item.engagedMs;
      for (const marker of item.visitors) {
        channel.visitors.add(marker);
        trafficTotal.visitors.add(marker);
      }
      for (const marker of item.newVisitors) {
        channel.newVisitors.add(marker);
        trafficTotal.newVisitors.add(marker);
      }
      for (const marker of item.sessions) {
        channel.sessions.add(marker);
        trafficTotal.sessions.add(marker);
      }
    }
    for (const [name, item] of channelTraffic) {
      const dims: [string, string, string, string] = [name, "", "", ""];
      addMetric(acc, "channelTotal", dims, "pv", item.pv);
      addMetric(acc, "channelTotal", dims, "engagedMs", item.engagedMs);
      addMetric(acc, "channelTotal", dims, "visitors", item.visitors.size);
      addMetric(acc, "channelTotal", dims, "newVisitors", item.newVisitors.size);
      addMetric(acc, "channelTotal", dims, "returningVisitors", Math.max(0, item.visitors.size - item.newVisitors.size));
      addMetric(acc, "channelTotal", dims, "sessions", item.sessions.size);
    }
    const totalDims: [string, string, string, string] = ["", "", "", ""];
    addMetric(acc, "trafficTotal", totalDims, "pv", trafficTotal.pv);
    addMetric(acc, "trafficTotal", totalDims, "engagedMs", trafficTotal.engagedMs);
    addMetric(acc, "trafficTotal", totalDims, "visitors", trafficTotal.visitors.size);
    addMetric(acc, "trafficTotal", totalDims, "newVisitors", trafficTotal.newVisitors.size);
    addMetric(acc, "trafficTotal", totalDims, "returningVisitors", Math.max(0, trafficTotal.visitors.size - trafficTotal.newVisitors.size));
    addMetric(acc, "trafficTotal", totalDims, "sessions", trafficTotal.sessions.size);
    for (const item of landing.values()) {
      addMetric(acc, "landing", item.dims, "pv", item.pv);
      addMetric(acc, "landing", item.dims, "visitors", item.visitors.size);
      addMetric(acc, "landing", item.dims, "newVisitors", item.newVisitors.size);
    }

    // Component- and surface-level counts overlap. Count each visitor at the
    // same level as the denominator, independently of the component breakdown.
    const copied = new Set<string>();
    const copiedByChannel = new Map<string, Set<string>>();
    const usage = new Map<string, {
      dims: [string, string, string, string]; raw: number; effective: number; visitors: Set<string>; effectiveVisitors: Set<string>;
    }>();
    for (const row of usageRows) {
      const attribution = row.visitorMarker ? names.get(row.visitorMarker) : undefined;
      const channel = attribution?.sourceChannel || "unknown";
      const campaign = attribution?.utmCampaign || "";
      if (row.visitorMarker && firstSeen.has(row.visitorMarker)) {
        copied.add(row.visitorMarker);
        if (visitorsByChannel.get(channel)?.has(row.visitorMarker)) {
          const channelCopies = copiedByChannel.get(channel) ?? new Set<string>();
          channelCopies.add(row.visitorMarker);
          copiedByChannel.set(channel, channelCopies);
        }
      }
      if (row.effective) {
        addMetric(acc, "campaign", [channel, attribution?.utmSource || "", attribution?.utmMedium || "", campaign], "effectiveCopies", 1);
      }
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

    addMetric(acc, "copyVisitors", ["", "", "", ""], "visitors", copied.size);
    for (const [channel, markers] of copiedByChannel) {
      addMetric(acc, "copyVisitors", [channel, "", "", ""], "visitors", markers.size);
    }
    const signupVisitors = new Set<string>();
    const signupVisitorsByChannel = new Map<string, Set<string>>();
    for (const row of signups) {
      const view = row.visitorMarker && firstSeen.get(row.visitorMarker);
      if (row.visitorMarker && view && view.time <= row.createdAt.getTime()) {
        signupVisitors.add(row.visitorMarker);
        const group = signupVisitorsByChannel.get(view.channel) ?? new Set<string>();
        group.add(row.visitorMarker);
        signupVisitorsByChannel.set(view.channel, group);
      }
      addMetric(acc, "campaign", [row.sourceChannel, row.utmSource || "", row.utmMedium || "", row.utmCampaign || ""], "signups", 1);
      addMetric(acc, "signup", [row.sourceChannel, row.registerMethod, row.utmCampaign || "", row.landingPath || ""], "signups", 1);
    }
    addMetric(acc, "signupVisitors", ["", "", "", ""], "visitors", signupVisitors.size);
    for (const [channel, markers] of signupVisitorsByChannel) {
      addMetric(acc, "signupVisitors", [channel, "", "", ""], "visitors", markers.size);
    }
    for (const row of growthEvents) {
      const channel = row.visitorMarker ? names.get(row.visitorMarker)?.sourceChannel || "unknown" : "unknown";
      addMetric(acc, "event", [row.name, channel, row.slug || "", row.method || ""], "count", 1);
    }
    for (const row of accountEvents) {
      addMetric(acc, "account", [row.action, row.method, row.success ? "1" : "0", row.failureReason || ""], "count", 1);
    }

    // Own these results on the signup day. All observations can then be finalized
    // before the signup expires, even when the activity day is still retained.
    const observedDays = RETENTION_OFFSETS.map((offset) => day + offset);
    const byMarker = new Map(signups.map((user) => [user.userMarker, user]));
    for (const markers of chunk([...byMarker.keys()])) {
      const [views, actions] = await Promise.all([
        this.prisma.pageViewEvent.findMany({
          where: { userMarker: { in: markers }, day: { in: observedDays } },
          select: { userMarker: true, day: true },
        }),
        this.coreEventsForUsers(markers, dayStartUtc(day), dayEndUtc(day + 30)),
      ]);
      const active = new Set<string>();
      const core = new Set<string>();
      const activated = new Set<string>();
      for (const view of views) {
        if (view.userMarker) active.add(view.userMarker + ":" + view.day);
      }
      for (const action of actions) {
        const user = byMarker.get(action.userMarker);
        if (!user) continue;
        const time = action.occurredAt.getTime();
        const elapsed = time - user.createdAt.getTime();
        if (elapsed >= 0 && elapsed <= 7 * DAY_MS) activated.add(action.userMarker);
        core.add(action.userMarker + ":" + beijingDay(time));
      }
      for (const marker of markers) {
        const user = byMarker.get(marker)!;
        const dims: [string, string, string] = [String(weekStart(day)), user.sourceChannel, user.registerMethod];
        if (activated.has(marker)) addMetric(acc, "activation", [...dims, "signup"], "activatedUsers", 1);
        for (const offset of RETENTION_OFFSETS) {
          const key = marker + ":" + (day + offset);
          if (active.has(key)) addMetric(acc, "retention", [...dims, "D" + offset], "activeUsers", 1);
          if (core.has(key)) addMetric(acc, "retention", [...dims, "D" + offset], "coreUsers", 1);
        }
      }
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

  async rollupDay(day: number): Promise<number> {
    const now = new Date(Date.now());
    const observedThrough = beijingDay(now.getTime());
    const rows = await this.metricsForDay(day);
    const data = [
      ...rows.map((row) => ({ ...row, updatedAt: now })),
      { day, scope: "rollup", dim1: "", dim2: "", dim3: "", dim4: "", metric: "done", value: 1, updatedAt: now },
      { day, scope: "rollup", dim1: "", dim2: "", dim3: "", dim4: "", metric: "observedThrough", value: observedThrough, updatedAt: now },
      { day, scope: "trafficTotal", dim1: "", dim2: "", dim3: "", dim4: "", metric: "complete", value: 1, updatedAt: now },
    ];
    return this.prisma.$transaction(async (tx) => {
      // Old event-day activation and retention rows are still needed by expired
      // signup cohorts. Only replace rows belonging to this signup day.
      const owned: Prisma.DailyMetricWhereInput = {
        day, OR: [
          { scope: { in: ROLLUP_SCOPES } },
          { scope: "activation", dim4: "signup" },
          { scope: "retention", dim4: { in: RETENTION_OFFSETS.map((offset) => "D" + offset) } },
        ],
      };
      // Never let a partially pruned day overwrite an existing summary. Counts
      // for traffic and actions are append-only, but attribution can change,
      // so compare those totals across dimensions and cohorts by signup group.
      const protectedMetrics = ["signups", "activatedUsers", "activeUsers", "coreUsers", "pv", "rawCopies", "effectiveCopies", "mcpRaw", "mcpEffective", "count"];
      const previous = await tx.dailyMetric.findMany({
        where: { ...owned, metric: { in: protectedMetrics } },
      });
      const protectedCounts = (metrics: DailyMetricRow[]) => {
        const totals = new Map<string, number>();
        for (const row of metrics) {
          const cohort = ["signup", "retention", "activation"].includes(row.scope);
          const key = cohort
            ? metricKey(row.scope, [row.dim1, row.dim2, row.dim3, row.dim4], row.metric)
            : row.scope + ":" + row.metric;
          totals.set(key, (totals.get(key) ?? 0) + row.value);
        }
        return totals;
      };
      const next = protectedCounts(rows.filter((row) => protectedMetrics.includes(row.metric)));
      const previousCounts = protectedCounts(previous);
      let sourceIncreased = false;
      const increasedKeys: string[] = [];
      for (const [key, count] of next) {
        if (count > (previousCounts.get(key) ?? 0)) {
          sourceIncreased = true;
          increasedKeys.push(key);
        }
      }
      for (const [key, count] of previousCounts) {
        if ((next.get(key) ?? 0) < count) {
          const error = new Error("Incomplete source data for " + dayIso(day) + ". Existing summary preserved.") as Error & {
            code?: string;
            day?: number;
            sourceIncreased?: boolean;
            increasedKeys?: string[];
          };
          error.code = "INCOMPLETE_SOURCE_DATA";
          error.day = day;
          error.sourceIncreased = sourceIncreased;
          error.increasedKeys = increasedKeys;
          throw error;
        }
      }
      await tx.dailyMetric.deleteMany({ where: owned });
      const written = await tx.dailyMetric.createMany({ data });
      if (written.count !== data.length) throw new Error("Incomplete summary for " + dayIso(day));
      return written.count;
    }, { timeout: 30_000 });
  }

  /**
   * Why an existing summary for a day with partial source detail cannot be
   * reused for pruning. Returns null only for a finalized summary whose
   * observation window is closed and whose remaining source does not exceed it.
   */
  private async incompleteDayReason(day: number, sourceIncreased: boolean, increasedKeys: string[]): Promise<string | null> {
    const today = beijingDay(Date.now());
    const age = today - day;
    if (age <= 30) {
      return `existing summary is not final for signup age ${age} (observations are still open)`;
    }
    const requiredObservedThrough = day + 30;
    const markers = await this.prisma.dailyMetric.findMany({
      where: { day, scope: "rollup", metric: { in: ["done", "observedThrough"] } },
      select: { metric: true, value: true },
    });
    const done = markers.find((row) => row.metric === "done")?.value === 1;
    if (!done) {
      return "no completed rollup marker (done=1); existing summary cannot be trusted";
    }
    const observed = markers.find((row) => row.metric === "observedThrough")?.value;
    if (typeof observed !== "number" || observed < requiredObservedThrough) {
      return `rollup observation horizon observedThrough=${observed ?? "missing"} requires ${requiredObservedThrough} (${dayIso(requiredObservedThrough)}); existing summary cannot be trusted`;
    }
    if (sourceIncreased) {
      return "remaining source detail exceeds the existing summary (" + increasedKeys.slice(0, 3).join(", ") + "); refusing to overwrite it";
    }
    const complete = await this.prisma.dailyMetric.findFirst({
      where: { day, scope: "overview", metric: "complete", value: 1 },
      select: { day: true },
    });
    if (!complete) {
      return "existing summary is missing the overview completeness marker (scope=overview, metric=complete)";
    }
    return null;
  }

  async rollupRange(fromDay: number, toDay: number, options: { tolerateIncomplete?: boolean } = {}) {
    const today = beijingDay(Date.now());
    const from = Math.max(fromDay, 0);
    const to = Math.min(toDay, today);
    const skippedDays: { day: number; date: string; reason: string }[] = [];
    const incompleteDays: { day: number; date: string; reason: string }[] = [];
    let rowsWritten = 0;
    let rolledUpDays = 0;
    let completedDays = 0;
    let completedThroughDay: number | null = null;
    for (let day = from; day <= to; day++) {
      try {
        rowsWritten += await this.rollupDay(day);
        rolledUpDays += 1;
        completedDays += 1;
        completedThroughDay = day;
      } catch (error) {
        const incomplete = error as Error & { code?: string; day?: number; sourceIncreased?: boolean; increasedKeys?: string[] };
        if (!options.tolerateIncomplete || incomplete?.code !== "INCOMPLETE_SOURCE_DATA" || incomplete.day !== day) {
          throw error;
        }
        const reason = await this.incompleteDayReason(day, incomplete.sourceIncreased === true, incomplete.increasedKeys ?? []);
        if (reason !== null) {
          incompleteDays.push({ day, date: dayIso(day), reason });
          break;
        }
        skippedDays.push({
          day,
          date: dayIso(day),
          reason: "existing finalized summary preserved because partial source detail is incomplete",
        });
        completedDays += 1;
        completedThroughDay = day;
      }
    }
    return {
      fromDay: from,
      toDay: to,
      days: Math.max(0, to - from + 1),
      rowsWritten,
      rolledUpDays,
      completedDays,
      completedThroughDay,
      skippedDays,
      incompleteDays,
    };
  }

  private async ensureRollups(fromDay: number, toDay: number): Promise<void> {
    const today = beijingDay(Date.now());
    const from = Math.max(fromDay, 0);
    const to = Math.min(toDay, today);
    if (from > to) return;
    const existing = await this.prisma.dailyMetric.findMany({
      where: {
        day: { gte: from, lte: to },
        OR: [
          { scope: "rollup", metric: { in: ["done", "observedThrough"] } },
          { scope: "trafficTotal", metric: "complete" },
        ],
      },
      select: { day: true, scope: true, metric: true, value: true },
    });
    const complete = new Set(existing.filter((row) => row.metric === "done").map((row) => row.day));
    const observed = new Map(existing.filter((row) => row.metric === "observedThrough").map((row) => [row.day, row.value]));
    const canonical = new Set(existing.filter((row) => row.scope === "trafficTotal").map((row) => row.day));
    for (let day = from; day <= to; day++) {
      // Today's visits, signup + 7 days and D30 observations may still change.
      // Always finalize each window once after its last calendar day.
      const age = today - day;
      const lastRequired = day + (age > 30 ? 31 : 8);
      if (age <= 7 || age === 30 || !complete.has(day) || (observed.get(day) ?? 0) < lastRequired ||
        (age <= 30 && !canonical.has(day))) {
        await this.rollupDay(day);
      }
    }
  }

  /**
   * Days outside the 90-day detail window normally only have summaries. If an
   * imported or interrupted historical day still has complete detail but no
   * summary, rebuild it before reporting instead of silently showing zero.
   */
  private async ensureRequestedRollups(fromDay: number, toDay: number) {
    const cutoffDay = beijingDay(Date.now()) - 89;
    const history = await overviewHistory(this.prisma, fromDay, Math.min(toDay, cutoffDay - 1));
    for (const day of history.days) {
      if (!day.detail.rows || day.hasTrustedRollup) continue;
      try {
        await this.rollupDay(day.day);
      } catch {
        // The coverage check below reports an incomplete source as unavailable
        // and preserves any trusted archived summary that already exists.
      }
    }
  }

  private async summaryOnlyActivity(days: number[]): Promise<boolean> {
    if (!days.length) return false;
    const row = await this.prisma.dailyMetric.findFirst({
      where: {
        day: { in: days },
        scope: { in: ["traffic", "landing", "usage", "signup", "activation", "campaign", "copyVisitors", "signupVisitors"] },
        metric: { notIn: ["observedThrough"] },
        value: { gt: 0 },
      },
      select: { day: true },
    });
    return Boolean(row);
  }

  async rebuild(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to"]);
    const range = resolveRange(query);
    const today = beijingDay(Date.now());
    const fromDay = Math.max(range.fromDay, today - 89);
    const toDay = Math.min(range.toDay, today);
    const result = await this.rollupRange(fromDay, toDay);
    return { ok: true, ...result };
  }

  private async trackingStart() {
    return resolveCollectionStart(this.prisma, beijingDay());
  }

  private async series(fromDay: number, toDay: number) {
    const rows = await this.prisma.dailyMetric.findMany({
      where: { day: { gte: fromDay, lte: toDay }, scope: { in: ["traffic", "trafficTotal", "usage", "signup", "activation", "rollup"] } },
      select: { day: true, scope: true, dim4: true, metric: true, value: true },
    });
    const map = new Map<number, {
      day: number; date: string; visitors: number; newVisitors: number; pv: number; sessions: number;
      rawCopies: number; effectiveCopies: number; signups: number; activatedUsers: number;
    }>();
    const totals = new Map<number, { visitors: number; newVisitors: number; pv: number; sessions: number }>();
    for (let day = fromDay; day <= toDay; day++) {
      map.set(day, {
        day, date: dayIso(day), visitors: 0, newVisitors: 0, pv: 0, sessions: 0,
        rawCopies: 0, effectiveCopies: 0, signups: 0, activatedUsers: 0,
      });
    }
    for (const row of rows) {
      const item = map.get(row.day);
      if (!item) continue;
      if (row.scope === "trafficTotal") {
        const total = totals.get(row.day) ?? { visitors: 0, newVisitors: 0, pv: 0, sessions: 0 };
        if (row.metric === "visitors") total.visitors += row.value;
        else if (row.metric === "newVisitors") total.newVisitors += row.value;
        else if (row.metric === "pv") total.pv += row.value;
        else if (row.metric === "sessions") total.sessions += row.value;
        totals.set(row.day, total);
      } else if (row.scope === "traffic") {
        if (row.metric === "visitors") item.visitors += row.value;
        else if (row.metric === "newVisitors") item.newVisitors += row.value;
        else if (row.metric === "pv") item.pv += row.value;
        else if (row.metric === "sessions") item.sessions += row.value;
      } else if (row.scope === "usage") {
        if (row.metric === "rawCopies") item.rawCopies += row.value;
        else if (row.metric === "effectiveCopies") item.effectiveCopies += row.value;
      } else if (row.scope === "signup" && row.metric === "signups") {
        item.signups += row.value;
      } else if (row.scope === "activation" && row.dim4 === "signup" && row.metric === "activatedUsers") {
        item.activatedUsers += row.value;
      }
    }
    for (const [day, total] of totals) {
      const item = map.get(day);
      if (item) Object.assign(item, total);
    }
    const signupDays = new Set(rows.filter((row) => row.scope === "rollup" && row.metric === "observedThrough").map((row) => row.day));
    return Array.from(map.values()).map((point) => ({
      ...point, activatedUsers: point.signups && !signupDays.has(point.day) ? null : point.activatedUsers,
    }));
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
    const today = beijingDay(Date.now());
    const day = { gte: range.fromDay, lte: range.toDay };
    // Read the signup dates requested, including a partial first/last week.
    // Old retention rows are keyed by action day, so D30 can fall after "to".
    const rows = await this.prisma.dailyMetric.findMany({
      where: { OR: [
        { day, scope: "signup", metric: "signups" },
        { day, scope: "activation", metric: "activatedUsers", dim4: "signup" },
        { day, scope: "rollup", metric: "observedThrough" },
        { day: { gte: range.fromDay, lte: range.toDay + 30 }, scope: "retention" },
      ] },
    });
    const signupDays = new Set(rows.filter((row) => row.scope === "rollup").map((row) => row.day));
    const groups = new Map<string, {
      cohortWeek: number; cohortLabel: string; channel: string; method: string; size: number;
      activated: number; activationKnown: boolean; d1Users: number; d7Users: number; d30Users: number;
      d1Core: number; d7Core: number; d30Core: number; d1Eligible: number; d7Eligible: number; d30Eligible: number;
    }>();
    const groupKey = (signupDay: number, channel: string, method: string) =>
      [weekStart(signupDay), channel, method].join("\u0001");
    for (const row of rows) {
      if (row.scope !== "signup") continue;
      const week = weekStart(row.day);
      const key = groupKey(row.day, row.dim1, row.dim2);
      const item = groups.get(key) ?? {
        cohortWeek: week, cohortLabel: dayIso(week), channel: row.dim1, method: row.dim2, size: 0,
        activated: 0, activationKnown: true, d1Users: 0, d7Users: 0, d30Users: 0,
        d1Core: 0, d7Core: 0, d30Core: 0, d1Eligible: 0, d7Eligible: 0, d30Eligible: 0,
      };
      item.size += row.value;
      // The legacy activation rows stored only an action day and signup week.
      // Never invent the signup date of an already expired account.
      if (!signupDays.has(row.day)) item.activationKnown = false;
      for (const offset of RETENTION_OFFSETS) {
        if (row.day + offset <= today) item[`d${offset}Eligible`] += row.value;
      }
      groups.set(key, item);
    }
    for (const row of rows) {
      if (row.scope === "activation") {
        const item = groups.get(groupKey(row.day, row.dim2, row.dim3));
        if (item) item.activated += row.value;
      } else if (row.scope === "retention") {
        const current = row.dim4.startsWith("D");
        const offset = RETENTION_OFFSETS.find((n) => row.dim4 === (current ? "D" : "") + n);
        if (!offset) continue;
        const signupDay = current ? row.day : row.day - offset;
        if (signupDay < range.fromDay || signupDay > range.toDay || signupDay + offset > today) continue;
        if (current !== signupDays.has(signupDay)) continue;
        const item = groups.get(groupKey(signupDay, row.dim2, row.dim3));
        if (!item) continue;
        if (row.metric === "activeUsers") item[`d${offset}Users`] += row.value;
        else if (row.metric === "coreUsers") item[`d${offset}Core`] += row.value;
      }
    }
    const observedRate = (count: number, eligible: number) => eligible > 0 ? percent(count, eligible) : null;
    return Array.from(groups.values()).map((item) => ({
      ...item,
      activated: item.activationKnown ? item.activated : null,
      activationRate: item.activationKnown ? percent(item.activated, item.size) : null,
      d1Rate: observedRate(item.d1Users, item.d1Eligible),
      d7Rate: observedRate(item.d7Users, item.d7Eligible),
      d30Rate: observedRate(item.d30Users, item.d30Eligible),
      d1CoreRate: observedRate(item.d1Core, item.d1Eligible),
      d7CoreRate: observedRate(item.d7Core, item.d7Eligible),
      d30CoreRate: observedRate(item.d30Core, item.d30Eligible),
    })).sort((a, b) => b.cohortWeek - a.cohortWeek || b.size - a.size).slice(0, 200);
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

  private async liveSummary(fromDay: number, toDay: number) {
    const [traffic] = await this.sql<Record<string, unknown>>(
      `SELECT COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors,
       COUNT(DISTINCT "visitId") AS sessions, COALESCE(SUM("engagedMs"), 0) AS engagedMs
       FROM (${VISITS})`,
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

  private channelSummary(rows: DailyMetricRow[], copyCountsKnown: boolean, signupCountsKnown: boolean) {
    const signupVisitors = new Map<string, number>();
    const canonicalChannels = new Set(
      rows.filter((row) => row.scope === "channelTotal").map((row) => row.day + "\u0001" + row.dim1),
    );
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
      if (row.scope === "channelTotal") {
        const item = get(row.dim1);
        if (row.metric === "visitors") item.visitors += row.value;
        else if (row.metric === "newVisitors") item.newVisitors += row.value;
        else if (row.metric === "returningVisitors") item.returningVisitors += row.value;
        else if (row.metric === "sessions") item.sessions += row.value;
        else if (row.metric === "pv") item.pageViews += row.value;
        else if (row.metric === "engagedMs") item.engagedMs += row.value;
      } else if (row.scope === "traffic") {
        // Older summaries only have overlapping campaign rows. Use them only
        // for days that predate the distinct per-channel totals.
        if (canonicalChannels.has(row.day + "\u0001" + row.dim1)) continue;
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
      } else if (row.scope === "copyVisitors" && row.dim1) {
        get(row.dim1).copyVisitors += row.value;
      } else if (row.scope === "signupVisitors" && row.dim1) {
        signupVisitors.set(row.dim1, (signupVisitors.get(row.dim1) ?? 0) + row.value);
      } else if (row.scope === "signup" && row.metric === "signups") {
        get(row.dim1).signups += row.value;
      }
    }
    return Array.from(map.values()).map((item) => ({
      ...item,
      copyVisitors: copyCountsKnown ? item.copyVisitors : null,
      copyRate: copyCountsKnown && item.visitors ? percent(item.copyVisitors, item.visitors) : null,
      signupRate: signupCountsKnown && item.visitors ? percent(signupVisitors.get(item.channel) ?? 0, item.visitors) : null,
    })).sort((a, b) => b.visitors - a.visitors || b.signups - a.signups);
  }

  private async aggregateReport(range: ResolvedRange) {
    const rows = await this.prisma.dailyMetric.findMany({
      where: { day: { gte: range.fromDay, lte: range.toDay }, scope: { in: ["traffic", "trafficTotal", "channelTotal", "landing", "usage", "signup", "activation", "campaign", "copyVisitors", "signupVisitors", "rollup"] } },
      select: { day: true, scope: true, dim1: true, dim2: true, dim3: true, dim4: true, metric: true, value: true },
    });
    const total = {
      visitors: 0, newVisitors: 0, returningVisitors: 0, sessions: 0, pageViews: 0, engagedMs: 0,
      webCopies: 0, effectiveWebCopies: 0, copyVisitors: 0, signups: 0, activatedUsers: 0,
    };
    const canonicalDays = new Set(rows.filter((row) => row.scope === "trafficTotal").map((row) => row.day));
    for (const row of rows) {
      if (row.scope === "trafficTotal") {
        if (row.metric === "visitors") total.visitors += row.value;
        else if (row.metric === "newVisitors") total.newVisitors += row.value;
        else if (row.metric === "returningVisitors") total.returningVisitors += row.value;
        else if (row.metric === "sessions") total.sessions += row.value;
        else if (row.metric === "pv") total.pageViews += row.value;
        else if (row.metric === "engagedMs") total.engagedMs += row.value;
      } else if (row.scope === "traffic") {
        if (canonicalDays.has(row.day)) continue;
        if (row.metric === "visitors") total.visitors += row.value;
        else if (row.metric === "newVisitors") total.newVisitors += row.value;
        else if (row.metric === "returningVisitors") total.returningVisitors += row.value;
        else if (row.metric === "sessions") total.sessions += row.value;
        else if (row.metric === "pv") total.pageViews += row.value;
        else if (row.metric === "engagedMs") total.engagedMs += row.value;
      } else if (row.scope === "usage") {
        if (row.metric === "rawCopies") total.webCopies += row.value;
        else if (row.metric === "effectiveCopies") total.effectiveWebCopies += row.value;
      } else if (row.scope === "copyVisitors" && !row.dim1) {
        total.copyVisitors += row.value;
      } else if (row.scope === "signup" && row.metric === "signups") {
        total.signups += row.value;
      } else if (row.scope === "activation" && row.dim4 === "signup" && row.metric === "activatedUsers") {
        total.activatedUsers += row.value;
      }
    }
    const versionedDays = new Set(rows.filter((row) => row.scope === "rollup" && row.metric === "observedThrough").map((row) => row.day));
    const copyCountsKnown = !rows.some((row) => row.scope === "usage" && row.metric === "rawCopies" && !versionedDays.has(row.day));
    const activationKnown = !rows.some((row) => row.scope === "signup" && !versionedDays.has(row.day));
    const signupVisitors = rows.reduce((n, row) => n + (row.scope === "signupVisitors" && !row.dim1 ? row.value : 0), 0);
    const channels = this.channelSummary(rows, copyCountsKnown, activationKnown);
    const campaignsMap = new Map<string, {
      channel: string; source: string; medium: string; campaign: string; visitors: number; sessions: number;
      pageViews: number; effectiveCopies: number; signups: number;
    }>();
    const getCampaign = (channel: string, source: string, medium: string, campaign: string) => {
      const key = [channel, source, medium, campaign].join("\u0001");
      let item = campaignsMap.get(key);
      if (!item) {
        item = { channel, source, medium, campaign, visitors: 0, sessions: 0, pageViews: 0, effectiveCopies: 0, signups: 0 };
        campaignsMap.set(key, item);
      }
      return item;
    };
    const landingMap = new Map<string, {
      channel: string; landing: string; visitors: number; newVisitors: number; pageViews: number;
      visitorsKnown: boolean; legacySplit: boolean;
    }>();
    const getLanding = (channel: string, landing: string) => {
      const key = [channel, landing].join("\u0001");
      let item = landingMap.get(key);
      if (!item) {
        item = { channel, landing, visitors: 0, newVisitors: 0, pageViews: 0, visitorsKnown: true, legacySplit: false };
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
      } else if (row.scope === "campaign") {
        const item = getCampaign(row.dim1, row.dim2, row.dim3, row.dim4);
        if (row.metric === "effectiveCopies") item.effectiveCopies += row.value;
        if (row.metric === "signups") item.signups += row.value;
      } else if (row.scope === "usage" && row.metric === "effectiveCopies" && !versionedDays.has(row.day)) {
        // Legacy counts lack source/medium. Keep a separate unattributed row.
        getCampaign(row.dim1, "", "", row.dim2).effectiveCopies += row.value;
      } else if (row.scope === "signup" && row.metric === "signups" && !versionedDays.has(row.day)) {
        getCampaign(row.dim1, "", "", row.dim3).signups += row.value;
      } else if (row.scope === "landing") {
        const item = getLanding(row.dim1, row.dim2);
        // Older summaries stored device and locale in dim3/dim4. Those rows
        // cannot be merged into distinct visitors without double counting.
        const splitByDeviceOrLocale = Boolean(row.dim3 || row.dim4);
        if (splitByDeviceOrLocale) {
          item.legacySplit = true;
          item.visitorsKnown = false;
        }
        if (row.metric === "visitors") item.visitors += row.value;
        else if (row.metric === "newVisitors") item.newVisitors += row.value;
        else if (row.metric === "pv") item.pageViews += row.value;
      }
    }
    const campaigns = Array.from(campaignsMap.values())
      .filter((item) => item.source || item.medium || item.campaign)
      .sort((a, b) => b.visitors - a.visitors || b.sessions - a.sessions)
      .slice(0, 60);
    const landingHistoryComplete = !Array.from(landingMap.values()).some((item) => item.legacySplit);
    // Sort on the final channel + landing dimensions, after merging every
    // archived split, and only then take the display limit.
    const landings = Array.from(landingMap.values())
      .map((item) => ({
        channel: item.channel,
        landing: item.landing,
        pageViews: item.pageViews,
        visitors: item.visitorsKnown ? item.visitors : null,
        newVisitors: item.visitorsKnown ? item.newVisitors : null,
      }))
      .sort((a, b) => (b.visitors ?? -1) - (a.visitors ?? -1) || b.pageViews - a.pageViews
        || a.channel.localeCompare(b.channel) || a.landing.localeCompare(b.landing))
      .slice(0, 60);
    return {
      metrics: {
        ...total,
        activatedUsers: activationKnown ? total.activatedUsers : null,
        copyVisitors: copyCountsKnown ? total.copyVisitors : null,
        copyRate: copyCountsKnown && total.visitors ? percent(total.copyVisitors, total.visitors) : null,
        signupRate: activationKnown && total.visitors ? percent(signupVisitors, total.visitors) : null,
      },
      previous: await this.previousAggregate(range),
      funnel: null,
      channels,
      campaigns,
      landings,
      landingHistoryComplete,
    };
  }

  private async previousAggregate(range: ResolvedRange, compareDailyCounts = true) {
    if (range.prevFromDay === null || range.prevToDay === null) return null;
    const coverage = await overviewHistory(this.prisma, range.prevFromDay, range.prevToDay);
    const expectedDays = range.prevToDay - range.prevFromDay + 1;
    if (
      coverage.days.length !== expectedDays ||
      coverage.days.some((day) => !day.hasTrustedRollup && !day.hasDetail)
    ) return null;
    const rows = await this.prisma.dailyMetric.findMany({
      where: { day: { gte: range.prevFromDay, lte: range.prevToDay }, scope: { in: ["traffic", "trafficTotal", "usage", "signup", "rollup"] } },
      select: { day: true, scope: true, metric: true, value: true },
    });
    if (rows.filter((row) => row.scope === "rollup" && row.metric === "done").length !== expectedDays) return null;
    const canonicalDays = new Set(rows.filter((row) => row.scope === "trafficTotal").map((row) => row.day));
    const result = { visitors: 0, sessions: 0, effectiveWebCopies: 0, signups: 0, pageViews: 0 };
    for (const row of rows) {
      if (row.scope === "trafficTotal" && row.metric === "visitors") result.visitors += row.value;
      else if (row.scope === "trafficTotal" && row.metric === "sessions") result.sessions += row.value;
      else if (row.scope === "trafficTotal" && row.metric === "pv") result.pageViews += row.value;
      else if (row.scope === "traffic" && !canonicalDays.has(row.day) && row.metric === "visitors") result.visitors += row.value;
      else if (row.scope === "traffic" && !canonicalDays.has(row.day) && row.metric === "sessions") result.sessions += row.value;
      else if (row.scope === "traffic" && !canonicalDays.has(row.day) && row.metric === "pv") result.pageViews += row.value;
      else if (row.scope === "usage" && row.metric === "effectiveCopies") result.effectiveWebCopies += row.value;
      else if (row.scope === "signup" && row.metric === "signups") result.signups += row.value;
    }
    // Daily distinct counts cannot be compared to a range-wide distinct count.
    return compareDailyCounts ? result : { ...result, visitors: null, sessions: null };
  }

  private async liveReport(range: ResolvedRange, cutoffDay: number) {
    const from = range.fromDay;
    const to = range.toDay;
    const [trafficTotal] = await this.sql<Record<string, unknown>>(
      `SELECT COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors,
       COUNT(DISTINCT "visitId") AS sessions, COALESCE(SUM("engagedMs"), 0) AS engagedMs
       FROM (${VISITS})`,
      from, to,
    );
    const channelTraffic = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(NULLIF("firstChannel", ''), "sourceChannel", 'unknown') AS channel,
       COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors,
       COUNT(DISTINCT "visitId") AS sessions, COALESCE(SUM("engagedMs"), 0) AS engagedMs
       FROM (${VISITS}) GROUP BY 1`,
      from, to,
    );
    const campaignTraffic = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(NULLIF("firstChannel", ''), "sourceChannel", 'unknown') AS channel,
       COALESCE("utmSource", '') AS source, COALESCE("utmMedium", '') AS medium, COALESCE("utmCampaign", '') AS campaign,
       COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors, COUNT(DISTINCT "visitId") AS sessions
       FROM (${VISITS}) GROUP BY 1, 2, 3, 4`,
      from, to,
    );
    const landingTraffic = await this.sql<Record<string, unknown>>(
      `SELECT COALESCE(NULLIF("firstChannel", ''), "sourceChannel", 'unknown') AS channel,
       COALESCE(NULLIF("firstLandingPath", ''), "pagePath") AS landing,
       COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS visitors,
       COUNT(DISTINCT CASE WHEN "isNewVisitor" = 1 THEN "visitorMarker" END) AS newVisitors
       FROM (${VISITS}) GROUP BY 1, 2`,
      from, to,
    );
    // Use the first-touch snapshot on page views even if VisitorAttribution
    // has aged out. Aggregate at full UTM granularity before splitting by channel.
    const usageRows = await this.sql<Record<string, unknown>>(
      `WITH firstView AS (
         SELECT visitorMarker, MIN(occurredAt) AS firstTime,
                COALESCE(NULLIF(firstChannel, ''), sourceChannel, 'unknown') AS channel,
                utmSource, utmMedium, utmCampaign
         FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY visitorMarker
       )
       SELECT COALESCE(v.channel, va.sourceChannel, 'unknown') AS channel,
         COALESCE(v.utmSource, va.utmSource, '') AS source,
         COALESCE(v.utmMedium, va.utmMedium, '') AS medium,
         COALESCE(v.utmCampaign, va.utmCampaign, '') AS campaign,
         COUNT(*) AS rawCopies, SUM(u.effective) AS effectiveCopies,
         COUNT(DISTINCT v.visitorMarker) AS copyVisitors
       FROM UsageEvent u LEFT JOIN firstView v ON v.visitorMarker = u.visitorMarker
       LEFT JOIN VisitorAttribution va ON va.visitorMarker = u.visitorMarker AND v.visitorMarker IS NULL
       WHERE u.day BETWEEN ? AND ? AND u.source = 'web' GROUP BY 1, 2, 3, 4`,
      from, to, from, to,
    );
    const signupRows = await this.sql<Record<string, unknown>>(
      `SELECT sourceChannel AS channel, COALESCE(utmSource, '') AS source,
         COALESCE(utmMedium, '') AS medium, COALESCE(utmCampaign, '') AS campaign, COUNT(*) AS signups
       FROM UserAttribution WHERE signupDay BETWEEN ? AND ? GROUP BY 1, 2, 3, 4`,
      from, to,
    );
    const signups = await this.prisma.userAttribution.findMany({
      where: { signupDay: { gte: from, lte: to } },
      select: { userMarker: true, visitorMarker: true, createdAt: true },
    });
    // A funnel is a sequence of people, not a sum of independent event counts.
    // Keep only visitors with an observed page before their first qualifying action.
    const coreVisitorRows = await this.sql<{ visitorMarker: string; firstCore: number | bigint }>(
      `WITH views AS (
         SELECT visitorMarker, MIN(occurredAt) AS firstView FROM PageViewEvent
         WHERE day BETWEEN ? AND ? GROUP BY visitorMarker
       ), actions AS (
         SELECT visitorMarker, occurredAt FROM UsageEvent
         WHERE day BETWEEN ? AND ? AND source = 'web' AND effective = 1
         UNION ALL SELECT visitorMarker, occurredAt FROM GrowthEvent
         WHERE day BETWEEN ? AND ? AND name IN ('export', 'copy_link')
       )
       SELECT v.visitorMarker, MIN(CAST(a.occurredAt AS INTEGER)) AS firstCore
       FROM views v JOIN actions a ON a.visitorMarker = v.visitorMarker AND a.occurredAt >= v.firstView
       GROUP BY v.visitorMarker`, from, to, from, to, from, to,
    );
    const coreVisitors = new Map(coreVisitorRows.map((row) => [row.visitorMarker, asNumber(row.firstCore)]));

    const activated = new Set<string>();
    if (signups.length) {
      const signupTimes = new Map(signups.map((row) => [row.userMarker, row.createdAt.getTime()]));
      const events = await this.coreEventsForUsers([...signupTimes.keys()], dayStartUtc(from), dayEndUtc(to + 7));
      for (const event of events) {
        const signupAt = signupTimes.get(event.userMarker);
        if (signupAt === undefined) continue;
        const elapsed = event.occurredAt.getTime() - signupAt;
        if (elapsed >= 0 && elapsed <= 7 * DAY_MS) activated.add(event.userMarker);
      }
    }
    const registeredAfterCore = new Set<string>();
    const reactivated = new Set<string>();
    const converted = await this.sql<{ channel: string; visitors: number | bigint }>(
      `WITH firstVisits AS (
         SELECT visitorMarker, MIN(occurredAt) AS seen,
                COALESCE(NULLIF(firstChannel,''), sourceChannel, 'unknown') AS channel
         FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY visitorMarker
       )
       SELECT v.channel, COUNT(DISTINCT v.visitorMarker) AS visitors FROM firstVisits v
       JOIN UserAttribution s ON s.visitorMarker = v.visitorMarker AND s.createdAt >= v.seen
       WHERE s.signupDay BETWEEN ? AND ? GROUP BY v.channel`, from, to, from, to,
    );
    const registeredByChannel = new Map(converted.map((row) => [row.channel, asNumber(row.visitors)]));
    const registeredVisitors = converted.reduce((n, row) => n + asNumber(row.visitors), 0);
    for (const row of signups) {
      if (!row.visitorMarker) continue;
      const firstCore = coreVisitors.get(row.visitorMarker);
      if (firstCore === undefined || firstCore >= row.createdAt.getTime()) continue;
      registeredAfterCore.add(row.visitorMarker);
      if (activated.has(row.userMarker)) reactivated.add(row.visitorMarker);
    }
    const activatedAfterCore = reactivated.size;

    const sumUsage = (key: string) => usageRows.reduce((sum, row) => sum + asNumber(row[key]), 0);
    const copyVisitors = sumUsage("copyVisitors");
    const visitors = asNumber(trafficTotal?.visitors);
    const newVisitors = asNumber(trafficTotal?.newVisitors);
    const metrics = {
      visitors,
      newVisitors,
      returningVisitors: Math.max(0, visitors - newVisitors),
      sessions: asNumber(trafficTotal?.sessions),
      pageViews: asNumber(trafficTotal?.pv),
      engagedMs: asNumber(trafficTotal?.engagedMs),
      webCopies: sumUsage("rawCopies"),
      effectiveWebCopies: sumUsage("effectiveCopies"),
      copyVisitors,
      signups: signups.length,
      registeredAfterCore: registeredAfterCore.size,
      activatedUsers: activated.size,
      activatedAfterCore,
      copyRate: visitors ? percent(copyVisitors, visitors) : null,
      signupRate: visitors ? percent(registeredVisitors, visitors) : null,
    };
    const funnel = {
      exact: true,
      steps: [
        { key: "visitors", value: visitors },
        { key: "core_action", value: coreVisitors.size },
        { key: "register", value: registeredAfterCore.size },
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
      item.copyVisitors += asNumber(row.copyVisitors);
    }
    for (const row of signupRows) {
      getChannel(String(row.channel ?? "unknown")).signups += asNumber(row.signups);
    }
    const channelList = Array.from(channels.values()).map((item) => ({
      ...item,
      copyRate: item.visitors ? percent(item.copyVisitors, item.visitors) : null,
      signupRate: item.visitors ? percent(registeredByChannel.get(item.channel) ?? 0, item.visitors) : null,
    })).sort((a, b) => b.visitors - a.visitors || b.signups - a.signups);

    const campaignMap = new Map<string, {
      channel: string; source: string; medium: string; campaign: string; visitors: number; sessions: number;
      pageViews: number; effectiveCopies: number; signups: number;
    }>();
    const getCampaign = (channel: string, source: string, medium: string, campaign: string) => {
      const key = [channel, source, medium, campaign].join("\u0001");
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
      getCampaign(String(row.channel ?? "unknown"), String(row.source ?? ""), String(row.medium ?? ""), String(row.campaign ?? "")).effectiveCopies += asNumber(row.effectiveCopies);
    }
    for (const row of signupRows) {
      getCampaign(String(row.channel ?? "unknown"), String(row.source ?? ""), String(row.medium ?? ""), String(row.campaign ?? "")).signups += asNumber(row.signups);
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

    let previous = null;
    if (range.prevFromDay !== null && range.prevToDay !== null) {
      if (range.prevFromDay >= cutoffDay) {
        const previousCoverage = await overviewHistory(this.prisma, range.prevFromDay, range.prevToDay);
        const previousDays = range.prevToDay - range.prevFromDay + 1;
        if (
          previousCoverage.days.length === previousDays &&
          previousCoverage.days.every((day) => day.hasDetail || day.hasTrustedRollup ||
            (day.day >= cutoffDay && day.detail.rows > 0)) &&
          !(await this.summaryOnlyActivity(
            previousCoverage.days.filter((day) => !day.hasDetail && day.detail.rows === 0).map((day) => day.day),
          ))
        ) previous = await this.liveSummary(range.prevFromDay, range.prevToDay);
      } else {
        previous = await this.previousAggregate(range, false);
      }
    }
    return { metrics, previous, funnel, channels: channelList, campaigns, landings, landingHistoryComplete: true };
  }

  async report(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to"]);
    const range = resolveRange(query);
    const today = beijingDay(Date.now());
    const cutoffDay = today - 89;
    await this.ensureRollups(cutoffDay, today);
    const collected = await this.trackingStart();
    const startDay = collected?.day ?? null;
    const trackingStart = startDay === null ? null : dayIso(startDay);
    const uncollected = startDay !== null && range.toDay < startDay;
    // Without a marker or trusted archived evidence an "all time" total cannot
    // claim that days before the oldest retained detail had no visits.
    const unknownAllTime = range.isAll && startDay === null;
    const dataAvailable = !uncollected && !unknownAllTime;
    const fromDay = startDay !== null ? Math.max(range.fromDay, startDay) : range.fromDay;
    const effective = dataAvailable && fromDay <= range.toDay && fromDay !== range.fromDay
      ? {
          ...range, fromDay, from: dayIso(fromDay), days: range.toDay - fromDay + 1,
          prevFromDay: range.prevFromDay !== null && startDay !== null && range.prevFromDay < startDay ? null : range.prevFromDay,
          prevToDay: range.prevFromDay !== null && startDay !== null && range.prevFromDay < startDay ? null : range.prevToDay,
        }
      : range;
    if (dataAvailable) {
      await this.ensureRequestedRollups(effective.fromDay, effective.toDay);
      if (effective.prevFromDay !== null && effective.prevToDay !== null) {
        await this.ensureRequestedRollups(effective.prevFromDay, effective.prevToDay);
      }
    }
    const history = dataAvailable
      ? await overviewHistory(this.prisma, effective.fromDay, effective.toDay, startDay, collected?.source ?? null)
      : null;
    // A retained day with real event rows is still usable live detail even if
    // an unrelated metric (for example page views) has no rows yet. Only days
    // with neither detail nor a trusted summary are unprovable.
    const isCoveredDay = (day: { day: number; hasDetail: boolean; hasTrustedRollup: boolean; detail: { rows: number } }) =>
      day.hasDetail || day.hasTrustedRollup || (day.day >= cutoffDay && day.detail.rows > 0);
    const unavailableDays = history
      ? history.days.filter((day) => !isCoveredDay(day)).map((day) => day.dayString)
      : [];
    const unavailableReasons = !dataAvailable
      ? ["collection_start_unavailable"]
      : unavailableDays.length
        ? sortOverviewReasons(history!.days
          .filter((day) => !isCoveredDay(day))
          .flatMap((day) => day.reasons.length ? day.reasons : ["missing_detail"]))
        : [];
    const covered = dataAvailable && unavailableDays.length === 0 && history!.days.length === effective.days;
    const live = covered && effective.fromDay >= cutoffDay &&
      !(await this.summaryOnlyActivity(
        history!.days.filter((day) => !day.hasDetail && day.detail.rows === 0).map((day) => day.day),
      ));
    const body = !covered
      ? {
          metrics: {
            visitors: 0, newVisitors: 0, returningVisitors: 0, sessions: 0, pageViews: 0, engagedMs: 0,
            webCopies: 0, effectiveWebCopies: 0, copyVisitors: null, signups: 0, activatedUsers: null,
            copyRate: null, signupRate: null,
          },
          previous: null, funnel: null, channels: [], campaigns: [], landings: [], landingHistoryComplete: false,
        }
      : live ? await this.liveReport(effective, cutoffDay) : await this.aggregateReport(effective);
    const [series, keyEvents, cohorts] = covered
      ? await Promise.all([
          this.series(effective.fromDay, effective.toDay),
          this.keyEvents(effective.fromDay, effective.toDay),
          this.cohorts(effective),
        ])
      : [[], [], []];
    return {
      range: {
        preset: range.preset, from: effective.from, to: effective.to, fromDay: effective.fromDay, toDay: effective.toDay,
        days: effective.days, isAll: range.isAll,
      },
      liveDetail: live,
      visitorBasis: live ? "unique" : "daily-sum",
      detailRetentionDays: 90,
      trackingStart,
      trackingStartSource: collected?.source ?? null,
      dataAvailable: covered,
      unavailableDays,
      unavailableReasons,
      generatedAt: new Date().toISOString(),
      ...body,
      series,
      keyEvents,
      cohorts,
    };
  }
}
