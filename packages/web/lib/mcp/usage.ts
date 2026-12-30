import { isIP } from "node:net";
import type { McpTelemetryEvent, PromptUse } from "./server";

export function clientFallback(headers: Headers) {
  return clientType(headers.get("user-agent") ?? "");
}

export type McpTelemetryBatch =
  | { kind: "tool"; tool: string; client: string; success: boolean; errorCategory?: string; durationMs: number; slug?: string; stack?: string; variant?: string; lang?: string; resultCount?: number; clientVersion?: string }
  | { kind: "protocol"; method: "initialize" | "tools_list" | "other"; client: string; success: boolean; durationMs: number; clientVersion?: string };

const CLIENT_INFO_META_KEY = "io.modelcontextprotocol/clientInfo";
const CLIENT_VERSION = /^[0-9A-Za-z][0-9A-Za-z._+-]{0,31}$/;

function infoVersion(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const version = (value as { version?: unknown }).version;
  return typeof version === "string" && CLIENT_VERSION.test(version) ? version : undefined;
}

// Stateless legacy transports start a fresh server for each request, so keep the
// version the client put in initialize, or in request metadata for newer clients.
export function reportedClientVersion(body: unknown) {
  const messages: unknown[] = Array.isArray(body) ? body : [body];
  for (const item of messages) {
    if (!item || typeof item !== "object") continue;
    const params = (item as { params?: unknown }).params;
    if (!params || typeof params !== "object" || Array.isArray(params)) continue;
    const value = params as { clientInfo?: unknown; _meta?: unknown };
    const meta = value._meta && typeof value._meta === "object" && !Array.isArray(value._meta)
      ? (value._meta as Record<string, unknown>)[CLIENT_INFO_META_KEY] : undefined;
    const version = infoVersion(meta) ?? infoVersion(value.clientInfo);
    if (version) return version;
  }
  return undefined;
}

export type McpCallRecord = { event: McpTelemetryEvent; client?: string; clientVersion?: string };

export function buildTelemetryEvents(calls: McpCallRecord[], body: unknown, fallback: string, ok: boolean, durationMs: number) {
  const reported = reportedClientVersion(body);
  const events: McpTelemetryBatch[] = calls.map(({ event, client, clientVersion }) => {
    const version = clientVersion ?? reported;
    return {
      kind: "tool", ...event, client: client ? clientType(client) : fallback,
      ...(version ? { clientVersion: version } : {}),
    };
  });
  const messages: unknown[] = Array.isArray(body) ? body : [body];
  for (const item of messages) {
    if (!item || typeof item !== "object") continue;
    const message = item as { method?: unknown; error?: unknown };
    const method = typeof message.method === "string" ? message.method : "";
    let mapped: "initialize" | "tools_list" | "other" | null = null;
    if (method === "initialize") mapped = "initialize";
    else if (method === "tools/list") mapped = "tools_list";
    else if (method && method !== "tools/call" && method !== "ping" && !method.startsWith("notifications/")) mapped = "other";
    if (mapped) events.push({
      kind: "protocol", method: mapped, client: fallback, success: ok && !message.error, durationMs,
      ...(mapped === "initialize" && reported ? { clientVersion: reported } : {}),
    });
  }
  return events;
}

// Separate best-effort channel for tool and protocol counters. It never carries arguments, prompts, or identifiers.
export function telemetryReporter(headers: Headers, port = process.env.FEELCURVE_USAGE_PORT) {
  const address = headers.get("x-real-ip");
  if (!port || !/^\d{1,5}$/.test(port) || !address || !isIP(address)) return;
  return async (events: McpTelemetryBatch[]) => {
    if (events.length === 0) return;
    try {
      await fetch(`http://127.0.0.1:${port}/api/internal/mcp-events`, {
        method: "POST", redirect: "error", cache: "no-store",
        headers: { "Content-Type": "application/json", "X-FeelCurve-Source": "mcp", "X-Real-IP": address },
        body: JSON.stringify({ events: events.slice(0, 64) }),
        signal: AbortSignal.timeout(1500),
      });
    } catch {
      // Telemetry is optional. Never retry and never affect the MCP response.
    }
  };
}


export function clientType(name: string) {
  name = name.replaceAll("_", "-");
  if (/\bcodex\b/i.test(name)) return "codex";
  if (/\bcursor\b/i.test(name)) return "cursor";
  if (/\bclaude\b/i.test(name)) return "claude";
  return "other";
}

// Only enabled on a loopback-bound server behind a proxy that replaces X-Real-IP.
export function usageReporter(headers: Headers, port = process.env.FEELCURVE_USAGE_PORT) {
  const address = headers.get("x-real-ip");
  if (!port || !/^\d{1,5}$/.test(port) || !address || !isIP(address)) return;
  const fallback = clientType(headers.get("user-agent") ?? "");
  return async ({ slug, stack, variant, lang }: PromptUse, name?: string) => {
    const client = name ? clientType(name) : fallback;
    try {
      await fetch(`http://127.0.0.1:${port}/api/internal/mcp-usage`, {
        method: "POST", redirect: "error", cache: "no-store",
        headers: { "Content-Type": "application/json", "X-FeelCurve-Source": "mcp" },
        body: JSON.stringify({ slug, stack, variant, lang, client, address }),
        signal: AbortSignal.timeout(1500),
      });
    } catch {
      // No retries or request logging. A lost acknowledgment could double the raw total.
    }
  };
}
