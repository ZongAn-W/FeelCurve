import assert from "node:assert/strict";
import test from "node:test";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { createServer, type PromptUse } from "../lib/mcp/server";
import { clientType, usageReporter } from "../lib/mcp/usage";

test("only successful prompt tools report normalized public dimensions", async () => {
  const events: PromptUse[] = [];
  const handler = createMcpHandler(() => createServer(use => events.push(use)), { legacy: "stateless" });
  const slug = "magnetic-button";
  async function invoke(name: string, args: object) {
    const response = await handler.fetch(new Request("http://localhost/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    }));
    await response.text();
  }
  await invoke("search_effects", { query: "cart" });
  await invoke("get_effect", { slug });
  await invoke("get_effect_prompt", { slug, existingSource: "private" });
  await invoke("get_effect_prompt", { slug, params: { pull: 3000 } });
  assert.deepEqual(events, []);
  await invoke("get_effect_prompt", { slug, params: { pull: 24 } });
  assert.deepEqual(events, [{ slug, stack: "react", variant: "full", lang: "zh" }]);
});

test("usage reporting targets loopback only, limits client labels and tolerates outages", async t => {
  const headers = new Headers({ "x-real-ip": "192.0.2.12", "user-agent": "Codex/2.0" });
  assert.equal(usageReporter(headers, "invalid"), undefined);
  assert.equal(usageReporter(new Headers({ "x-forwarded-for": "192.0.2.12" }), "3001"), undefined);
  assert.deepEqual(["Codex/2.0", "claude-code", "Cursor", "private"].map(clientType),
    ["codex", "claude", "cursor", "other"]);
  const spy = t.mock.method(globalThis, "fetch", () => { throw new Error("offline"); });
  const report = usageReporter(headers, "3001")!;
  await report({ slug: "drag-stepper", stack: "auto", lang: "zh", variant: "retrofit" }, "Cursor/private");
  assert.equal(spy.mock.callCount(), 1);
  const [url, init] = spy.mock.calls[0].arguments;
  assert.equal(url, "http://127.0.0.1:3001/api/internal/mcp-usage");
  assert.deepEqual(JSON.parse(String(init?.body)), {
    slug: "drag-stepper", stack: "auto", lang: "zh", variant: "retrofit", address: "192.0.2.12", client: "cursor",
  });
});
