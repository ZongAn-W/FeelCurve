import { BadRequestException, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Prisma } from "@prisma/client";
import { isUUID } from "class-validator";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { GeoService } from "./geo";
import { beijingDay, DAY_MS } from "./time";
import { classifyClient, classifyOs, classifyBrowser, classifyDevice, cleanHostname, channelForHost, isAutomated } from "./ua";
import {
  analyticsMarker,
  analyticsSalt,
  sanitizeClickIdType,
  sanitizeLocale,
  sanitizeToken,
  sanitizeViewportClass,
  viewportClassForWidth,
} from "./growth-fields";

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const MAX_PENDING = 128;
const PAGE_RATE_PER_MINUTE = 180;
const HEARTBEAT_RATE_PER_MINUTE = 150;
const MAX_ENGAGED_DELTA_MS = 30_000;
const PAGEVIEW_KEYS = new Set([
  "eventId", "path", "prevPath", "referrerHost", "visitorId", "sessionId", "width", "notFound",
  "locale", "viewportClass", "utmSource", "utmMedium", "utmCampaign", "clickIdType",
]);
const HEARTBEAT_KEYS = new Set(["sessionId", "eventId", "path", "deltaMs"]);
const STATIC_FILE_RE = /\.(?:js|mjs|css|png|jpe?g|gif|svg|ico|webp|avif|woff2?|ttf|map|txt|xml|json|webp|mp4|webm|pdf)$/i;
const PATH_RE = /^\/[A-Za-z0-9\-_.\/]*$/;

export interface PageviewContext { address: string; userAgent?: string; acceptLanguage?: string; userId?: string | null }

export function isExcludedPath(path: string): boolean {
  if (path.startsWith("/admin") || path.startsWith("/api") || path.startsWith("/_next")) return true;
  if (path === "/mcp" || path.startsWith("/mcp/") && !path.startsWith("/mcp/setup")) return true;
  if (path.startsWith("/health") || path.startsWith("/.well-known")) return true;
  if (path === "/robots.txt" || path === "/sitemap.xml" || path === "/favicon.ico" || path === "/opengraph-image") return true;
  if (path === "/catalog.json" || path === "/mcp.md") return true;
  if (STATIC_FILE_RE.test(path)) return true;
  return false;
}

export function validPagePath(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 180 && value.startsWith("/") &&
    !value.startsWith("//") && !value.includes("?") && !value.includes("#") && !value.includes("\\") &&
    !value.includes("..") && PATH_RE.test(value);
}

export function classifyPage(path: string, notFound: boolean): { pageType: string; effectSlug: string | null } {
  if (notFound) return { pageType: "not_found", effectSlug: null };
  if (path === "/") return { pageType: "home", effectSlug: null };
  if (path === "/effects" || path === "/effects/") return { pageType: "effects_list", effectSlug: null };
  const effect = /^\/effects\/([a-z0-9-]{1,80})$/.exec(path);
  if (effect) return { pageType: "effect", effectSlug: effect[1] };
  if (path === "/mcp/setup") return { pageType: "mcp_setup", effectSlug: null };
  if (path === "/favorites") return { pageType: "favorites", effectSlug: null };
  if (path === "/login") return { pageType: "login", effectSlug: null };
  if (path === "/register") return { pageType: "register", effectSlug: null };
  if (path === "/privacy") return { pageType: "privacy", effectSlug: null };
  return { pageType: "page", effectSlug: null };
}

interface WindowEntry { count: number; windowStart: number }

@Injectable()
export class AnalyticsService {
  private writeTail: Promise<void> = Promise.resolve();
  private pending = 0;
  private readonly windows = new Map<string, WindowEntry>();
  private readonly seenBeats = new Map<string, number>();
  private visitorSalt: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly geo: GeoService,
  ) {
    this.visitorSalt = analyticsSalt(this.config);
  }

  private marker(kind: string, id: string): string {
    return analyticsMarker(this.visitorSalt, kind, id);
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

  private uuidField(value: unknown, code: string): string {
    if (typeof value !== "string" || !isUUID(value, "4")) throw new BadRequestException(code);
    return value.toLowerCase();
  }

  private rejectUnknownKeys(body: unknown, allowed: Set<string>, code: string): Record<string, unknown> {
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new BadRequestException(code);
    const record = body as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (!allowed.has(key)) throw new BadRequestException(code);
    }
    return record;
  }

  async recordPageview(body: unknown, context: PageviewContext) {
    const record = this.rejectUnknownKeys(body, PAGEVIEW_KEYS, "INVALID_ANALYTICS_EVENT");
    this.limit("pv:" + context.address, PAGE_RATE_PER_MINUTE);
    for (const key of ["eventId", "visitorId", "sessionId"]) {
      if (typeof record[key] !== "string" || (record[key] as string).length > 64) throw new BadRequestException("INVALID_ANALYTICS_EVENT");
    }
    const eventId = this.uuidField(record.eventId, "INVALID_ANALYTICS_EVENT");
    const visitorId = this.uuidField(record.visitorId, "INVALID_ANALYTICS_EVENT");
    const sessionId = this.uuidField(record.sessionId, "INVALID_ANALYTICS_EVENT");
    if (!validPagePath(record.path) || isExcludedPath(record.path)) return { ok: true, ignored: true };
    if (record.notFound !== undefined && typeof record.notFound !== "boolean") throw new BadRequestException("INVALID_ANALYTICS_EVENT");
    const path = record.path as string;
    const prevPath = validPagePath(record.prevPath) && record.prevPath !== path && !isExcludedPath(record.prevPath) ? (record.prevPath as string) : null;
    const width = typeof record.width === "number" && Number.isFinite(record.width) && record.width > 0 && record.width <= 10000 ? Math.round(record.width) : undefined;
    if (isAutomated(context.userAgent)) return { ok: true, ignored: true };

    const nowMs = Date.now();
    const now = new Date(nowMs);
    const day = beijingDay(nowMs);
    const visitorMarker = this.marker("visitor", visitorId);
    const sessionMarker = this.marker("session", sessionId);
    const referrerHost = cleanHostname(typeof record.referrerHost === "string" ? record.referrerHost : null);
    const sourceChannel = prevPath ? "internal" : channelForHost(referrerHost);
    const referrerDomain = sourceChannel === "internal" || sourceChannel === "direct" ? null : referrerHost;
    const page = classifyPage(path, record.notFound === true);
    const geo = this.geo.lookup(context.address);
    const client = classifyClient(context.userAgent);
    const browser = client.browser !== "unknown" ? client.browser : classifyBrowser(context.userAgent);
    const os = classifyOs(context.userAgent);
    const deviceType = width !== undefined && width <= 767 && classifyDevice(context.userAgent, width) === "desktop"
      ? "mobile" : classifyDevice(context.userAgent, width);
    const locale = sanitizeLocale(record.locale);
    const viewportClass = sanitizeViewportClass(record.viewportClass) ?? (width !== undefined ? viewportClassForWidth(width) : null);
    const utmSource = sanitizeToken(record.utmSource);
    const utmMedium = sanitizeToken(record.utmMedium);
    const utmCampaign = sanitizeToken(record.utmCampaign);
    const clickIdType = sanitizeClickIdType(record.clickIdType);
    const userMarker = context.userId ? this.marker("user", context.userId) : null;

    let result: { ok: true; duplicate?: boolean } = { ok: true };
    try {
      result = await this.enqueue(async (tx) => {
        const duplicate = await tx.pageViewEvent.findUnique({ where: { eventId }, select: { id: true } });
        if (duplicate) return { ok: true as const, duplicate: true };
        let attribution = await tx.visitorAttribution.findUnique({ where: { visitorMarker } });
        const isNewVisitor = !attribution;
        if (!attribution) {
          attribution = await tx.visitorAttribution.create({
            data: {
              visitorMarker, firstSeenAt: now, firstDay: day, firstPath: path,
              landingPageType: page.pageType, effectSlug: page.effectSlug,
              sourceChannel, referrerDomain, utmSource, utmMedium, utmCampaign, clickIdType,
              locale, viewportClass, deviceType, browser, os, ...geo,
            },
          });
        }
        const cutoff = new Date(nowMs - SESSION_TIMEOUT_MS);
        const session = await tx.visitSession.findFirst({
          where: { sessionMarker, lastActivityAt: { gte: cutoff } },
          orderBy: { lastActivityAt: "desc" },
        });
        if (session) {
          await tx.visitSession.update({
            where: { id: session.id },
            data: {
              exitPath: path, lastActivityAt: now, pageViews: { increment: 1 },
              ...(userMarker && !session.userMarker ? { userMarker } : {}),
            },
          });
        } else {
          await tx.visitSession.create({
            data: {
              startedAt: now, lastActivityAt: now, day, visitorMarker, sessionMarker, entryPath: path, exitPath: path,
              pageViews: 1, engagedMs: 0, referrerDomain, sourceChannel, ...geo, browser, os, deviceType,
              isNewVisitor, locale, viewportClass, userMarker, firstChannel: attribution.sourceChannel,
              utmSource: attribution.utmSource, utmMedium: attribution.utmMedium, utmCampaign: attribution.utmCampaign,
              clickIdType: attribution.clickIdType, firstLandingPath: attribution.firstPath,
            },
          });
        }
        await tx.pageViewEvent.create({
          data: {
            occurredAt: now, day, pagePath: path, pageType: page.pageType, effectSlug: page.effectSlug,
            visitorMarker, sessionId: sessionMarker, prevPath, referrerDomain, sourceChannel, ...geo, browser, os, deviceType, eventId,
            isNewVisitor, locale, viewportClass, userMarker, firstChannel: attribution.sourceChannel,
            utmSource: attribution.utmSource, utmMedium: attribution.utmMedium, utmCampaign: attribution.utmCampaign,
            clickIdType: attribution.clickIdType, firstLandingPath: attribution.firstPath,
          },
        });
        return { ok: true as const };
      });
    } catch (error) {
      if (typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002") {
        return { ok: true, duplicate: true };
      }
      throw error;
    }
    return result;
  }

  async heartbeat(body: unknown, context: PageviewContext) {
    const record = this.rejectUnknownKeys(body, HEARTBEAT_KEYS, "INVALID_ANALYTICS_HEARTBEAT");
    this.limit("hb:" + context.address, HEARTBEAT_RATE_PER_MINUTE);
    const sessionId = this.uuidField(record.sessionId, "INVALID_ANALYTICS_HEARTBEAT");
    const eventId = this.uuidField(record.eventId, "INVALID_ANALYTICS_HEARTBEAT");
    if (!validPagePath(record.path) || isExcludedPath(record.path)) return { ok: true, ignored: true };
    const deltaMs = record.deltaMs;
    if (typeof deltaMs !== "number" || !Number.isFinite(deltaMs) || deltaMs < 0 || deltaMs > 120_000) {
      throw new BadRequestException("INVALID_ANALYTICS_HEARTBEAT");
    }
    if (isAutomated(context.userAgent)) return { ok: true, ignored: true };
    const nowMs = Date.now();
    for (const [key, at] of this.seenBeats) {
      if (nowMs - at > 180_000) this.seenBeats.delete(key); else break;
    }
    if (this.seenBeats.has(eventId) || this.seenBeats.size >= 5000) return { ok: true, ignored: true };
    this.seenBeats.set(eventId, nowMs);
    const delta = Math.min(Math.round(deltaMs), MAX_ENGAGED_DELTA_MS);
    if (delta <= 0) return { ok: true };
    const sessionMarker = this.marker("session", sessionId);
    const now = new Date(nowMs);
    await this.enqueue(async (tx) => {
      const session = await tx.visitSession.findFirst({
        where: { sessionMarker, lastActivityAt: { gte: new Date(nowMs - SESSION_TIMEOUT_MS) } },
        orderBy: { lastActivityAt: "desc" },
      });
      if (!session) return;
      await tx.visitSession.update({
        where: { id: session.id },
        data: { engagedMs: { increment: delta }, lastActivityAt: now },
      });
      const pageview = await tx.pageViewEvent.findFirst({
        where: { sessionId: sessionMarker, pagePath: record.path as string, occurredAt: { gte: session.startedAt } },
        orderBy: { occurredAt: "desc" },
        select: { id: true },
      });
      if (pageview) {
        await tx.pageViewEvent.update({ where: { id: pageview.id }, data: { engagedMs: { increment: delta } } });
      }
    });
    return { ok: true };
  }
}
