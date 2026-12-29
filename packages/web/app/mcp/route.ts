import { createMcpHandler } from "@modelcontextprotocol/server";
import { after } from "next/server";
import { createServer, type McpTelemetryEvent, type PromptUse } from "@/lib/mcp/server";
import { clientFallback, clientType, telemetryReporter, usageReporter, type McpTelemetryBatch } from "@/lib/mcp/usage";
import { setupPath } from "@/lib/mcp/setup";
import { SITE_URL } from "@/lib/site-info";

export const runtime = "nodejs";

const options = {
  legacy: "stateless", maxRequestBodySize: 64 * 1024, logger: {},
} as const;
const handler = createMcpHandler(() => createServer(), options);

function allowed(headers: Headers) {
  const host = headers.get("host");
  const local = host && /^(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/.test(host);
  if (host && host !== new URL(SITE_URL).host && !local) return false;
  const origin = headers.get("origin");
  return origin === null || origin === SITE_URL ||
    (local && origin === "http://" + host && origin === process.env.FEELCURVE_MCP_LOCAL_ORIGIN);
}

async function readBody(request: Request): Promise<unknown> {
  try {
    return JSON.parse(await request.clone().text());
  } catch {
    return null;
  }
}

async function handle(request: Request) {
  let response: Response;
  if (!allowed(request.headers)) {
    response = new Response(null, { status: 403 });
  } else if (request.method === "GET" && request.headers.get("sec-fetch-mode") === "navigate" &&
    request.headers.get("accept")?.includes("text/html")) {
    // Only document navigation goes to the guide. SDK requests stay on /mcp.
    response = new Response(null, { status: 307, headers: { Location: setupPath, Vary: "Accept, Sec-Fetch-Mode" } });
  } else {
    const report = request.method === "POST" && usageReporter(request.headers);
    if (report) {
      const telemetry = telemetryReporter(request.headers);
      const fallback = clientFallback(request.headers);
      const started = Date.now();
      const bodyPromise = readBody(request);
      // Each handler captures only its own successful prompt calls and tool metadata.
      const uses: { use: PromptUse; client?: string }[] = [];
      const calls: { event: McpTelemetryEvent; client?: string }[] = [];
      const tracked = createMcpHandler(() => createServer(
        (use, client) => uses.push({ use, client }),
        (event, client) => calls.push({ event, client }),
      ), options);
      response = await tracked.fetch(request);
      const ok = response.ok;
      if (ok) after(async () => {
        if (request.signal.aborted) return;
        try {
          for (const { use, client } of uses) await report(use, client);
        } catch {
          // Usage reporting never affects the MCP response.
        }
        try {
          const events: McpTelemetryBatch[] = calls.map(({ event, client }) => ({
            kind: "tool", ...event, client: client ? clientType(client) : fallback,
          }));
          const body = await bodyPromise;
          const messages: unknown[] = Array.isArray(body) ? body : [body];
          for (const item of messages) {
            if (!item || typeof item !== "object") continue;
            const message = item as { method?: unknown; error?: unknown };
            const method = typeof message.method === "string" ? message.method : "";
            let mapped: "initialize" | "tools_list" | "other" | null = null;
            if (method === "initialize") mapped = "initialize";
            else if (method === "tools/list") mapped = "tools_list";
            else if (method && method !== "tools/call" && method !== "ping" && !method.startsWith("notifications/")) mapped = "other";
            if (mapped) events.push({ kind: "protocol", method: mapped, client: fallback, success: ok && !message.error, durationMs: Date.now() - started });
          }
          if (telemetry && events.length > 0) await telemetry(events);
        } catch {
          // Telemetry is optional and never retried.
        }
      });
    } else {
      response = await handler.fetch(request);
    }
  }
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

export { handle as POST, handle as GET, handle as DELETE, handle as OPTIONS, handle as PUT, handle as PATCH };
