import { BadRequestException, Controller, ForbiddenException, Header, HttpCode, Injectable, Post, Req } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { Request } from "express";
import { isIP } from "node:net";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs, stacks, variants } from "../copies/catalog";
import { GeoService } from "./geo";
import { beijingDay } from "./time";
import { markCollectionStart } from "./tracking-start";

const TOOLS = ["search_effects", "get_effect", "get_effect_prompt"];
const PROTOCOL = ["initialize", "tools_list", "other"];
const CLIENTS = ["codex", "cursor", "claude", "other", "unknown"];
const ERRORS = ["invalid_input", "not_found", "unknown_tool", "internal"];
const TOOL_KEYS = new Set(["kind", "tool", "client", "success", "errorCategory", "durationMs", "slug", "stack", "variant", "lang", "resultCount", "clientVersion"]);
const PROTOCOL_KEYS = new Set(["kind", "method", "client", "durationMs", "success", "clientVersion"]);
const LOOPBACK = ["::1", "127.0.0.1", "::ffff:127.0.0.1"];
const CLIENT_VERSION = /^[0-9A-Za-z][0-9A-Za-z._+-]{0,31}$/;
const MAX_RESULT_COUNT = 1000000;

interface NormalizedEvent {
  tool: string; client: string; success: boolean; errorCategory: string | null; durationMs: number | null;
  slug: string | null; stack: string | null; variant: string | null; lang: string | null;
  resultCount: number | null; clientVersion: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function normalizeMcpEvent(raw: unknown): NormalizedEvent {
  if (!isRecord(raw)) throw new BadRequestException("INVALID_MCP_EVENT");
  const kind = raw.kind;
  if (kind === "protocol") {
    for (const key of Object.keys(raw)) if (!PROTOCOL_KEYS.has(key)) throw new BadRequestException("INVALID_MCP_EVENT");
    if (typeof raw.method !== "string" || !PROTOCOL.includes(raw.method)) throw new BadRequestException("INVALID_MCP_EVENT");
    if (typeof raw.client !== "string" || !CLIENTS.includes(raw.client)) throw new BadRequestException("INVALID_MCP_EVENT");
    if (raw.success !== undefined && typeof raw.success !== "boolean") throw new BadRequestException("INVALID_MCP_EVENT");
    const duration = typeof raw.durationMs === "number" && Number.isFinite(raw.durationMs) && raw.durationMs >= 0 && raw.durationMs <= 60000 ? Math.round(raw.durationMs) : null;
    const clientVersion = raw.method === "initialize" && typeof raw.clientVersion === "string" && CLIENT_VERSION.test(raw.clientVersion) ? raw.clientVersion : null;
    return { tool: "protocol:" + raw.method, client: raw.client, success: raw.success !== false, errorCategory: null, durationMs: duration, slug: null, stack: null, variant: null, lang: null, resultCount: null, clientVersion };
  }
  if (kind !== "tool") throw new BadRequestException("INVALID_MCP_EVENT");
  for (const key of Object.keys(raw)) if (!TOOL_KEYS.has(key)) throw new BadRequestException("INVALID_MCP_EVENT");
  if (typeof raw.tool !== "string" || !TOOLS.includes(raw.tool)) throw new BadRequestException("INVALID_MCP_EVENT");
  if (typeof raw.client !== "string" || !CLIENTS.includes(raw.client)) throw new BadRequestException("INVALID_MCP_EVENT");
  if (typeof raw.success !== "boolean") throw new BadRequestException("INVALID_MCP_EVENT");
  const errorCategory = raw.success ? null : (typeof raw.errorCategory === "string" && ERRORS.includes(raw.errorCategory) ? raw.errorCategory : "internal");
  const durationMs = typeof raw.durationMs === "number" && Number.isFinite(raw.durationMs) && raw.durationMs >= 0 ? Math.min(Math.round(raw.durationMs), 60000) : null;
  const slug = typeof raw.slug === "string" && liveSlugs.has(raw.slug) ? raw.slug : null;
  const stack = typeof raw.stack === "string" && stacks.includes(raw.stack) ? raw.stack : null;
  const variant = typeof raw.variant === "string" && variants.includes(raw.variant) ? raw.variant : null;
  const lang = raw.lang === "zh" || raw.lang === "en" ? raw.lang : null;
  const resultCount = raw.tool === "search_effects" && raw.success === true &&
    typeof raw.resultCount === "number" && Number.isInteger(raw.resultCount) && raw.resultCount >= 0 && raw.resultCount <= MAX_RESULT_COUNT
    ? raw.resultCount : null;
  const clientVersion = typeof raw.clientVersion === "string" && CLIENT_VERSION.test(raw.clientVersion) ? raw.clientVersion : null;
  return { tool: raw.tool, client: raw.client, success: raw.success, errorCategory, durationMs, slug, stack, variant, lang, resultCount, clientVersion };
}

@Injectable()
export class McpTelemetryService {
  private writeTail: Promise<void> = Promise.resolve();
  private pending = 0;
  private readonly geo: GeoService;

  constructor(private readonly prisma: PrismaService, geo: GeoService) {
    this.geo = geo;
  }

  record(events: NormalizedEvent[], address: string | null): Promise<void> {
    if (this.pending >= 64) return Promise.resolve();
    const nowMs = Date.now();
    const occurredAt = new Date(nowMs);
    const day = beijingDay(nowMs);
    const geo = this.geo.lookup(address);
    this.pending += 1;
    const task = this.writeTail.then(async () => {
      try {
        await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
          await markCollectionStart(tx, day);
          for (const event of events) {
            await tx.mcpCallEvent.create({
              data: { occurredAt, day, ...event, ...geo },
            });
          }
        });
      } catch {
        // Telemetry is isolated from the MCP protocol path and from other writes.
      }
    });
    this.writeTail = task.then(() => undefined, () => undefined);
    return task.finally(() => { this.pending -= 1; });
  }
}

@Controller("internal")
export class McpTelemetryController {
  constructor(private readonly telemetry: McpTelemetryService) {}

  @Post("mcp-events")
  @HttpCode(202)
  @Header("Cache-Control", "no-store")
  async record(@Req() request: Request) {
    if (!LOOPBACK.includes(request.socket.remoteAddress ?? "") || request.get("origin") ||
        request.get("x-forwarded-for") || request.get("forwarded") ||
        request.get("x-feelcurve-source") !== "mcp") {
      throw new ForbiddenException();
    }
    const raw = request.body;
    if (!isRecord(raw) || Object.keys(raw).some((key) => key !== "events") || !Array.isArray(raw.events) || raw.events.length === 0 || raw.events.length > 64) {
      throw new BadRequestException("INVALID_MCP_EVENT");
    }
    const events = raw.events.map(normalizeMcpEvent);
    const headerAddress = request.get("x-real-ip");
    const address = headerAddress && isIP(headerAddress) ? headerAddress : null;
    await this.telemetry.record(events, address);
    return { ok: true };
  }
}
