import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport, createMcpHandler } from "@modelcontextprotocol/server";
import { createServer, type McpTelemetryEvent, type PromptUse } from "../lib/mcp/server";
import { searchEffects } from "../lib/mcp/tools";
import { buildTelemetryEvents, clientFallback, reportedClientVersion, telemetryReporter, type McpTelemetryBatch } from "../lib/mcp/usage";
import { isTrackablePath, normalizeTrackedPath, referrerHostname } from "../lib/page-analytics";
import { adminRange, customRangeError, reportHref } from "../lib/admin-range";
import { deltaOf, fmtCompact, fmtDateTime, fmtDuration, fmtNum, fmtRatio } from "../lib/admin-format";
import { adminEffectBySlug, adminEffects, adminGroupOptions, adminGroupLabel } from "../lib/admin-effects";
import { DEDUP_LABELS, PAGE_NAME_LABELS, RANGE_PRESETS, SURFACE_LABELS, pageDisplayName } from "../lib/admin-i18n";
import { livePromptModules } from "../content/effects/prompt-modules";
import { effectGroups, getEffectGroup } from "../lib/effect-catalog";

test("page tracker keeps public routes, drops query strings, and excludes admin and static traffic", () => {
  assert.equal(normalizeTrackedPath("/"), "/");
  assert.equal(normalizeTrackedPath("/effects/magnetic-button?stack=vue&pull=30#top"), "/effects/magnetic-button");
  assert.equal(normalizeTrackedPath("/mcp/setup/"), "/mcp/setup");
  assert.equal(normalizeTrackedPath("/mcp"), null);
  assert.equal(normalizeTrackedPath("/mcp/sse"), null);
  assert.equal(normalizeTrackedPath("/admin"), null);
  assert.equal(normalizeTrackedPath("/admin/effects"), null);
  assert.equal(normalizeTrackedPath("/api/effects/usage"), null);
  assert.equal(normalizeTrackedPath("/_next/static/chunk.js"), null);
  assert.equal(normalizeTrackedPath("/effects/demo.png"), null);
  assert.equal(normalizeTrackedPath("/robots.txt"), null);
  assert.equal(normalizeTrackedPath("/catalog.json"), null);
  assert.equal(normalizeTrackedPath("/sitemap.xml"), null);
  assert.equal(normalizeTrackedPath("/effects/does-not-exist", true), "/effects/does-not-exist");
  assert.equal(normalizeTrackedPath("/admin/nope", true), "/404");
  assert.equal(normalizeTrackedPath("//evil.example", true), "/404");
  assert.equal(isTrackablePath("/privacy"), true);
  assert.equal(isTrackablePath("/join"), true);
});

test("referrer hosts are reduced to a clean domain and never keep paths or query strings", () => {
  assert.equal(referrerHostname("https://www.github.com/ZongAn-W/FeelCurve?token=secret#x"), "github.com");
  assert.equal(referrerHostname("https://search.brave.com/search?q=feelcurve"), "search.brave.com");
  assert.equal(referrerHostname("http://Example.COM.:8080/path"), "example.com");
  assert.equal(referrerHostname("javascript:alert(1)"), undefined);
  assert.equal(referrerHostname("not a url"), undefined);
  assert.equal(referrerHostname(""), undefined);
});

test("admin metric formatting never produces NaN or Infinity and uses Beijing time", () => {
  assert.deepEqual(deltaOf(5, 0), { kind: "new" });
  assert.deepEqual(deltaOf(0, 0), { kind: "flat" });
  assert.deepEqual(deltaOf(0, null), { kind: "none" });
  assert.deepEqual(deltaOf(10, 5), { kind: "value", pct: 100 });
  const drop = deltaOf(5, 10);
  assert.equal(drop.kind, "value");
  assert.equal(drop.pct, -50);
  assert.ok(!JSON.stringify(deltaOf(Number.MAX_SAFE_INTEGER, 1)).includes("Infinity"));
  assert.equal(fmtNum(NaN), "–");
  assert.equal(fmtNum(Infinity), "–");
  assert.equal(fmtNum(12486), "12,486");
  assert.equal(fmtRatio(Infinity), "–");
  assert.equal(fmtRatio(0.1234), "12.3%");
  assert.equal(fmtRatio(null), "–");
  assert.equal(fmtDateTime("2026-12-27T16:30:05.000Z"), "2026-12-28 00:30:05");
  assert.equal(fmtDateTime("not-a-date"), "–");
  assert.equal(fmtDuration(1250, "zh"), "1.3 秒");
  assert.equal(fmtDuration(1250, "en"), "1.3 s");
  assert.equal(fmtDuration(NaN, "en"), "–");
  assert.equal(fmtCompact(12486), "12.5K");
});

test("admin effect metadata follows the live registry without a hardcoded list", () => {
  assert.equal(adminEffects.length, livePromptModules.length);
  for (const { spec } of livePromptModules) {
    const meta = adminEffectBySlug[spec.slug];
    assert.ok(meta, "missing admin metadata for " + spec.slug);
    assert.deepEqual(meta.name, spec.name);
    assert.equal(meta.group, getEffectGroup(spec));
  }
  assert.deepEqual(adminGroupOptions.map((g) => g.id), effectGroups.filter((g) => g.id !== "all").map((g) => g.id));
  assert.equal(adminGroupLabel("buttons", "zh"), effectGroups.find((g) => g.id === "buttons")?.label.zh);
  assert.equal(adminGroupLabel("unknown-group", "en"), "unknown-group");
});

test("admin dictionary covers every required range, dedup state, surface and page label in both languages", () => {
  assert.deepEqual(RANGE_PRESETS.map((r) => r.id), ["today", "yesterday", "7d", "14d", "30d", "90d", "thisMonth", "lastMonth", "all", "custom"]);
  for (const key of ["first_use", "window_duplicate", "same_day_duplicate", "guest_to_login_carried", "missing_identity", "historical_unknown"]) {
    assert.ok(DEDUP_LABELS[key]?.label.zh && DEDUP_LABELS[key]?.label.en, "missing dedup label " + key);
  }
  for (const key of ["hero", "library_card", "effect_desktop", "effect_mobile", "prompt_panel", "other"]) {
    assert.ok(SURFACE_LABELS[key]?.zh && SURFACE_LABELS[key]?.en, "missing surface label " + key);
  }
  for (const path of ["/", "/effects", "/effects/magnetic-button", "/mcp/setup", "/favorites", "/login", "/register", "/privacy", "/404"]) {
    assert.ok(pageDisplayName(path, path === "/effects/magnetic-button" ? "effect" : null, "Magnetic button", "zh").length > 0);
  }
  assert.ok(PAGE_NAME_LABELS["/404"].zh && PAGE_NAME_LABELS["/404"].en);
});

test("MCP tool calls emit whitelisted telemetry for success and failure without free text", async () => {
  const uses: PromptUse[] = [];
  const events: { event: McpTelemetryEvent; client?: string; clientVersion?: string }[] = [];
  const handler = createMcpHandler(() => createServer((use) => uses.push(use), (event, client, clientVersion) => events.push({ event, client, clientVersion })), { legacy: "stateless" });
  async function invoke(name: string, args: object) {
    const response = await handler.fetch(new Request("http://localhost/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    }));
    await response.text();
  }
  await invoke("search_effects", { query: "private project codename", limit: 5 });
  await invoke("get_effect", { slug: "magnetic-button" });
  await invoke("get_effect_prompt", { slug: "magnetic-button", params: { pull: 24 }, stack: "vue", variant: "compact", lang: "en" });
  await invoke("get_effect_prompt", { slug: "not-a-real-effect" });
  await invoke("get_effect_prompt", { slug: "magnetic-button", stack: "angular" });
  await invoke("get_effect", { slug: "magnetic-button", privatePath: "/Users/me/secret" });
  const tools = events.map((e) => e.event.tool);
  assert.deepEqual(tools, ["search_effects", "get_effect", "get_effect_prompt", "get_effect_prompt", "get_effect_prompt", "get_effect"]);
  assert.deepEqual(events.map((e) => e.event.success), [true, true, true, false, false, false]);
  assert.equal(events[1].event.slug, "magnetic-button");
  assert.equal(events[2].event.slug, "magnetic-button");
  assert.equal(events[2].event.stack, "vue");
  assert.equal(events[2].event.variant, "compact");
  assert.equal(events[2].event.lang, "en");
  assert.equal(events[3].event.errorCategory, "not_found");
  assert.equal(events[3].event.slug, undefined, "unknown slugs are not retained");
  assert.equal(events[4].event.errorCategory, "invalid_input");
  assert.equal(events[5].event.errorCategory, "invalid_input");
  assert.equal(typeof events[0].event.resultCount, "number");
  assert.equal(events[0].event.resultCount, searchEffects({ query: "private project codename", limit: 5 }).total);
  assert.equal(events[0].event.tool, "search_effects");
  for (const entry of events.slice(1)) assert.equal(entry.event.resultCount, undefined, "only successful searches record a result count");
  for (const { event } of events) {
    const text = JSON.stringify(event);
    assert.ok(!text.includes("private"), "tool telemetry leaked argument text: " + text);
    assert.ok(!text.includes("secret"));
    assert.ok(Object.keys(event).every((key) => ["tool", "success", "errorCategory", "durationMs", "slug", "stack", "variant", "lang", "resultCount"].includes(key)));
  }
  assert.equal(uses.length, 1);
  assert.deepEqual(Array.from(Object.keys(uses[0])).sort(), ["lang", "slug", "stack", "variant"]);
});

test("MCP client version and search result count are captured for a connected client", async (t) => {
  const calls: { event: McpTelemetryEvent; client?: string; clientVersion?: string }[] = [];
  const server = createServer(undefined, (event, client, clientVersion) => calls.push({ event, client, clientVersion }));
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "Cursor", version: "0.46.0-beta" });
  t.after(async () => { await client.close(); await server.close(); });
  await server.connect(serverTransport);
  await client.connect(clientTransport);
  await client.callTool({ name: "search_effects", arguments: { query: "magnetic", limit: 5 } });
  await client.callTool({ name: "get_effect", arguments: { slug: "magnetic-button" } });
  const search = calls.find((entry) => entry.event.tool === "search_effects");
  const detail = calls.find((entry) => entry.event.tool === "get_effect");
  assert.ok(search && detail);
  assert.equal(search.client, "Cursor");
  assert.equal(search.clientVersion, "0.46.0-beta");
  assert.equal(typeof search.event.resultCount, "number");
  assert.ok((search.event.resultCount ?? 0) > 0);
  assert.equal(detail.event.resultCount, undefined);
  assert.equal(detail.clientVersion, "0.46.0-beta");
  assert.equal(JSON.stringify(search).includes("magnetic"), false);
});

test("stateless MCP telemetry keeps initialize and per-request metadata versions", () => {
  const initialize = {
    jsonrpc: "2.0", id: 0, method: "initialize",
    params: { protocolVersion: "2025-11-25", clientInfo: { name: "Cursor", version: "0.46.0-test" } },
  };
  const toolCall = { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "search_effects", arguments: { query: "secret query" } } };
  assert.equal(reportedClientVersion(initialize), "0.46.0-test");
  assert.equal(reportedClientVersion(toolCall), undefined);
  assert.deepEqual(buildTelemetryEvents([], initialize, "other", true, 4), [
    { kind: "protocol", method: "initialize", client: "other", success: true, durationMs: 4, clientVersion: "0.46.0-test" },
  ]);
  const failedHandshake = buildTelemetryEvents([], { ...initialize, error: { code: -32600 } }, "cursor", false, 2)[0];
  assert.equal(failedHandshake.success, false);
  assert.equal(failedHandshake.clientVersion, "0.46.0-test");
  const modern = {
    jsonrpc: "2.0", id: 2, method: "tools/call",
    params: {
      name: "search_effects", arguments: { query: "secret query" },
      _meta: { "io.modelcontextprotocol/clientInfo": { name: "Cursor", version: "1.0.0" } },
    },
  };
  const toolEvent: McpTelemetryEvent = { tool: "search_effects", success: true, durationMs: 5, resultCount: 2 };
  const events = buildTelemetryEvents([{ event: toolEvent }], modern, "cursor", true, 7);
  assert.deepEqual(events, [
    { kind: "tool", tool: "search_effects", success: true, durationMs: 5, resultCount: 2, client: "cursor", clientVersion: "1.0.0" },
  ]);
  assert.equal(JSON.stringify(events).includes("secret"), false);
  assert.equal(reportedClientVersion({
    ...toolCall, params: { ...toolCall.params, _meta: { "io.modelcontextprotocol/clientInfo": { version: "bad version!" } } },
  }), undefined);
  assert.equal(reportedClientVersion([initialize, modern]), "0.46.0-test");
  assert.deepEqual(buildTelemetryEvents([], { jsonrpc: "2.0", method: "tools/list" }, "cursor", true, 1), [
    { kind: "protocol", method: "tools_list", client: "cursor", success: true, durationMs: 1 },
  ]);
});

test("MCP telemetry reporter stays on loopback, requires a verified address, and never throws on outage", async (t) => {
  const headers = new Headers({ "x-real-ip": "192.0.2.12", "user-agent": "Cursor/1.0" });
  assert.equal(telemetryReporter(headers, "3001") !== undefined, true);
  assert.equal(telemetryReporter(new Headers({ "user-agent": "Cursor/1.0" }), "3001"), undefined);
  assert.equal(telemetryReporter(new Headers({ "x-real-ip": "not-an-ip" }), "3001"), undefined);
  assert.equal(telemetryReporter(headers, "invalid"), undefined);
  assert.equal(clientFallback(headers), "cursor");
  const batches: McpTelemetryBatch[] = [
    { kind: "tool", tool: "get_effect_prompt", client: "cursor", success: true, durationMs: 12, slug: "magnetic-button", stack: "react", variant: "full", lang: "zh" },
    { kind: "tool", tool: "search_effects", client: "cursor", success: true, durationMs: 8, resultCount: 12, clientVersion: "0.46.0-beta" },
  ];
  const spy = t.mock.method(globalThis, "fetch", async () => new Response("{}"));
  await telemetryReporter(headers, "3001")!(batches);
  const [url, init] = spy.mock.calls[0].arguments;
  assert.equal(url, "http://127.0.0.1:3001/api/internal/mcp-events");
  assert.deepEqual(JSON.parse(String(init?.body)), { events: batches });
  assert.equal((init?.headers as Record<string, string>)["X-FeelCurve-Source"], "mcp");
  spy.mock.mockImplementation(() => { throw new Error("offline"); });
  await telemetryReporter(headers, "3001")!(batches);
  assert.equal(spy.mock.callCount(), 2);
});

test("admin navigation carries dates but leaves report filters and pagination behind", () => {
  const link = (query: string) => reportHref("/admin/usage", adminRange(new URLSearchParams(query)));
  assert.equal(link("range=30d&page=4&sort=pv&q=hello"), "/admin/usage?range=30d");
  assert.equal(link("range=today&from=2026-01-01"), "/admin/usage?range=today");
  assert.equal(link("from=2026-01-01&to=2026-01-07&source=mcp"), "/admin/usage?range=custom&from=2026-01-01&to=2026-01-07");
  assert.equal(link("range=custom&from=2026-01-01"), "/admin/usage");
  assert.equal(link("range=unknown"), "/admin/usage");
});

test("custom dates enforce the inclusive 732-day limit and Beijing today", () => {
  const today = "2026-12-30";
  assert.equal(customRangeError("", today, today), "missing");
  assert.equal(customRangeError(today, "2026-12-29", today), "reversed");
  assert.equal(customRangeError(today, "2026-12-31", today), "future");
  assert.equal(customRangeError(today, today, today), null);
  assert.equal(customRangeError("2024-01-01", "2026-01-01", today), null);
  assert.equal(customRangeError("2024-01-01", "2026-01-02", today), "tooLong");
});
