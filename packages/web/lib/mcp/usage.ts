import { isIP } from "node:net";
import type { PromptUse } from "./server";

export function clientFallback(headers: Headers) {
  return clientType(headers.get("user-agent") ?? "");
}

export type McpTelemetryBatch =
  | { kind: "tool"; tool: string; client: string; success: boolean; errorCategory?: string; durationMs: number; slug?: string; stack?: string; variant?: string; lang?: string }
  | { kind: "protocol"; method: "initialize" | "tools_list" | "other"; client: string; success: boolean; durationMs: number };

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
