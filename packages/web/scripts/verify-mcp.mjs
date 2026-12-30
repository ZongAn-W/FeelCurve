// Node 22+. Run against a local production build. No client configuration is changed.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { Client, ProtocolError, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const { values } = parseArgs({ options: { cases: { type: "string" } } });
const cases = values.cases ? JSON.parse(readFileSync(values.cases, "utf8")).cases : [];
assert.ok(Array.isArray(cases));
const base = new URL(process.env.VERIFY_BASE ?? "http://127.0.0.1:3158");
assert.ok(["http:", "https:"].includes(base.protocol) && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname));
assert.equal(base.href, base.origin + "/");
const endpoint = new URL("/mcp", base);
const site = "https://feelcurve.com";
const marker = "mcp-private-" + crypto.randomUUID();
const privateValues = [marker, ...cases.map(c => c.arguments?.existingSource)
  .filter(value => typeof value === "string" && value.length > 0)];
const logPath = process.env.VERIFY_MCP_LOG;
const names = ["get_effect", "get_effect_prompt", "search_effects"];
const slug = "magnetic-button";
const cart = { slug: "drag-stepper", params: { distance: 24, returnMs: 300, step: 2 } };

function clean(text) {
  assert.ok(privateValues.every(value => !text.includes(value)), "private data in response or log");
}
async function localFetch(input, init) {
  const url = new URL(input instanceof Request ? input.url : input);
  assert.equal(url.origin, base.origin);
  const res = await fetch(input, { ...init, redirect: "error" });
  assert.ok(res.status < 500, "server error");
  if (url.pathname === "/mcp") {
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(res.headers.get("x-robots-tag"), "noindex");
    assert.equal(res.headers.get("mcp-session-id"), null);
  }
  clean(JSON.stringify([...res.headers]));
  return res;
}
async function get(path) {
  const res = await localFetch(new URL(path, base));
  assert.equal(res.status, 200);
  const body = await res.text();
  clean(body);
  return { body, headers: res.headers };
}
function parts(value) {
  const url = new URL(value);
  assert.ok(!url.username && !url.password && !url.hash);
  url.searchParams.sort();
  return [url.origin, url.pathname, [...url.searchParams]];
}
function subset(actual, expected) {
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual));
    assert.equal(actual.length, expected.length);
    expected.forEach((v, i) => subset(actual[i], v));
  } else if (expected && typeof expected === "object") {
    assert.ok(actual && typeof actual === "object" && !Array.isArray(actual));
    for (const [key, value] of Object.entries(expected)) {
      assert.ok(Object.hasOwn(actual, key), "missing field " + key);
      subset(actual[key], value);
    }
  } else if (typeof expected === "string" && /^https?:\/\//.test(expected)) {
    assert.deepEqual(parts(actual), parts(expected));
  } else assert.equal(actual, expected);
}

async function compareExports(data) {
  const { matchedPresetId, specUrl, promptUrl, ...expected } = data;
  assert.ok(matchedPresetId === null || typeof matchedPresetId === "string");
  const [origin, path, query] = parts(expected.presetUrl);
  assert.equal(origin, site);
  assert.equal(path, "/effects/" + expected.slug);
  const local = (link, suffix) => {
    assert.deepEqual(parts(link), [site, path + suffix, query]);
    return base.origin + path + suffix + new URL(link).search;
  };
  const spec = JSON.parse((await get(local(specUrl, "/spec.json"))).body);
  assert.deepEqual(parts(spec.presetUrl), [base.origin, path, query]);
  assert.deepEqual({ ...spec, presetUrl: expected.presetUrl }, expected);
  assert.equal((await get(local(promptUrl, "/prompt.md"))).body, expected.prompt);
  return local(expected.presetUrl, "");
}

let calls = 0;
async function check(client, { name, arguments: args, expect, expectError, checklistLength }) {
  assert.ok(names.includes(name));
  let result;
  try {
    result = await client.callTool({ name, arguments: args });
  } catch (error) {
    if (!expectError || !(error instanceof ProtocolError) || error.code !== -32602) throw error;
    clean(error.message + JSON.stringify(error.data));
    return;
  }
  calls++;
  clean(JSON.stringify(result));
  const text = result.content.filter(c => c.type === "text").map(c => c.text).join("\n");
  if (expectError) {
    assert.equal(result.isError, true);
    assert.match(text, /INVALID_|UNKNOWN_|Input validation error/);
    return text;
  }
  assert.ok(!result.isError, text.slice(0, 100));
  assert.match(text, /FeelCurve/);
  const data = result.structuredContent;
  assert.ok(data);
  if (name === "get_effect_prompt") {
    assert.equal(data.checklist.length, 7);
    assert.ok(data.prompt.length && !text.includes(data.prompt));
    assert.ok(text.includes(data.presetUrl) && text.includes(data.promptUrl));
  } else {
    assert.ok(!Object.hasOwn(data, "prompt"));
    assert.doesNotMatch(text, /sourcePath|existingSource|buildPrompt|components\/effects/);
  }
  if (expect !== undefined) subset(data, expect);
  if (checklistLength !== undefined) assert.equal(data.checklist.length, checklistLength);
  return data;
}

async function connect(era) {
  const options = era === "modern" ? { versionNegotiation: { mode: "auto" } } : {};
  const client = new Client({ name: "feelcurve-verifier", version: "1.0.0" }, options);
  await client.connect(new StreamableHTTPClientTransport(endpoint, {
    fetch: localFetch, requestInit: { headers: {
      "x-forwarded-host": marker + ".invalid", "x-forwarded-proto": "https",
      forwarded: "host=" + marker + ".invalid",
    } },
  }));
  assert.equal(client.getProtocolEra(), era);
  assert.ok(client.getNegotiatedProtocolVersion());
  assert.equal(client.getServerVersion()?.name, "feelcurve");
  const { tools, nextCursor } = await client.listTools();
  assert.equal(nextCursor, undefined);
  assert.deepEqual(tools.map(t => t.name).sort(), names);
  for (const tool of tools) {
    assert.ok(tool.description.length);
    for (const schema of [tool.inputSchema, tool.outputSchema]) {
      assert.equal(schema.type, "object");
      assert.equal(schema.additionalProperties, false);
    }
    subset(tool.annotations, { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
  }
  console.log(era, client.getNegotiatedProtocolVersion(), names.join(", "));
  return client;
}

async function exercise(client) {
  const call = (name, args, expect) => check(client, { name, arguments: args, expect });
  const prompt = (args, expect) => call("get_effect_prompt", args, expect);
  const cartMatches = [cart.slug, "cart-updates"];
  for (const [query, matches] of [
    ["点赞动画", ["like-burst"]], ["heart animation", ["like-burst"]],
    ["购物车数量", cartMatches], ["cart quantity", cartMatches],
    ["保存成功", ["submit-button"]], ["防误删", ["hold-to-delete"]],
  ]) {
    await call("search_effects", { query }, { total: matches.length, items: matches.map(slug => ({ slug })) });
  }
  await call("search_effects", { query: marker }, { total: 0, items: [], nextOffset: null });
  const detail = await call("get_effect", { slug: "submit-button" }, {
    presets: [{ id: "snappy" }, { id: "default" }, { id: "relaxed" }],
  });
  assert.ok(detail.guide.limit && detail.guide.related.every(r => r.name && r.reason));
  await prompt({ slug: "submit-button", presetId: "snappy" }, { matchedPresetId: "snappy" });
  const bold = await prompt({ slug, presetId: "bold" }, {
    matchedPresetId: "bold", params: { pull: 32, stiffness: 240, damping: 19, glow: true },
  });
  await prompt({ slug, params: { pull: 32 } }, {
    matchedPresetId: null, params: { pull: 32, stiffness: 260, damping: 20 },
  });
  const results = await Promise.all([
    prompt({ ...cart, stack: "vue" }, {
      ...cart, lang: "zh", variant: "full", fileScope: { mode: "create", files: ["components/effects/DragStepper.vue"] },
    }),
    prompt({ presetUrl: bold.presetUrl, params: { glow: false }, stack: "vue", lang: "en" }, {
      params: { ...bold.params, glow: false }, lang: "en", stack: "vue", matchedPresetId: null,
    }),
    prompt({ ...cart, stack: "auto", variant: "retrofit" }, {
      ...cart, lang: "zh", fileScope: { mode: "existing", files: [] }, dependencies: [],
    }),
    prompt({ slug, variant: "compact", lang: "en", stack: "auto" }, {
      stack: "auto", variant: "compact", lang: "en", fileScope: { mode: "auto", files: [] }, dependencies: [],
    }),
  ]);
  assert.equal(new URL(results[1].presetUrl).searchParams.get("glow"), "0");
  const previews = await Promise.all(results.map(compareExports));
  const bad = (args, name = "get_effect_prompt") => check(client, { name, arguments: args, expectError: true });
  assert.match(await bad({ slug: "submit-button", presetId: "bold" }), /snappy, default, relaxed/);
  for (const args of [
    {}, { slug: marker }, { slug, [marker]: marker }, { slug, existingSource: marker },
    { slug, params: { [marker]: true } }, { slug, params: { glow: 1 } }, { slug, params: { pull: 999 } },
    { slug: cart.slug, params: { distance: 23 } }, { presetUrl: "https://" + marker + ".invalid/effects/" + slug },
    { presetUrl: bold.presetUrl + "&pull=16" }, { presetUrl: bold.presetUrl + "&existingSource=" + marker },
    { slug, presetUrl: bold.presetUrl }, { presetId: "bold", presetUrl: bold.presetUrl },
  ]) await bad(args);
  await bad({ query: "x".repeat(121) }, "search_effects");
  await bad({ slug: marker }, "get_effect");
  for (const entry of cases) await check(client, entry);
  return { presetUrl: results[1].presetUrl, local: previews[1], params: results[1].params,
    fileScope: results[1].fileScope, checklistLength: results[1].checklist.length, retrofit: previews[2] };
}

async function boundaries() {
  const stream = await localFetch(endpoint, { headers: { accept: "text/event-stream" } });
  assert.equal(stream.status, 405);
  const { body: page } = await get("/mcp/setup");
  assert.match(page, /<h1>FeelCurve MCP<\/h1>/);
  assert.ok((await get("/")).body.includes('href="/mcp/setup"'));
  const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };
  async function post(body, status, extra = {}) {
    const res = await localFetch(endpoint, { method: "POST", headers: { ...headers, ...extra }, body, duplex: "half" });
    assert.equal(res.status, status);
    clean(await res.text());
  }
  for (const origin of ["null", site + ".invalid", site + "/", "http://feelcurve.com"]) {
    await post("{}", 403, { origin });
  }
  await post("{" + marker, 400, { origin: site });
  await post("{}", 415, { "content-type": "text/plain" });
  await post(" ".repeat(65537), 413);
  // No Content-Length. The body limit must hold across chunks.
  await post((async function* () {
    yield Buffer.alloc(65536, 32);
    yield Buffer.from(marker);
  })(), 413);
  for (const lang of ["zh", "en"]) {
    const { headers, body } = await get(lang === "zh" ? "/mcp.md" : "/mcp.md?lang=en");
    assert.match(headers.get("content-type"), /^text\/markdown; charset=utf-8/i);
    assert.equal(headers.get("content-language"), lang);
    assert.ok(body.includes(lang === "zh" ? "通过 MCP 读取动效" : "Read effects with MCP"));
    for (const term of [...names, "Codex", "Claude Code", "Cursor", site + "/mcp"]) assert.ok(body.includes(term));
    const setup = await get("/mcp.md?setup=1&lang=" + lang);
    assert.ok(setup.body.includes("codex mcp add feelcurve --url " + endpoint.href));
    assert.doesNotMatch(setup.body, /npm ci|build:web/);
  }
}

await boundaries();
const clients = [];
try {
  for (const era of ["legacy", "modern"]) clients.push(await connect(era));
  const [legacy, modern] = await Promise.all(clients.map(exercise));
  assert.deepEqual(legacy, modern);
  console.log(legacy);
} finally {
  await Promise.all(clients.map(c => c.close()));
}
if (logPath) clean(readFileSync(logPath, "utf8"));
console.log({ calls, extraCasesPerClient: cases.length, logChecked: Boolean(logPath) });
