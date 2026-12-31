import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { GET, POST } from "../app/mcp/route";
import { GET as markdown } from "../app/mcp.md/route";
import { clientSettings, installInstructions, setupOrigin, setupPath } from "../lib/mcp/setup";
import { effectPresets } from "../content/effects/presets";
import { livePromptModules } from "../content/effects/prompt-modules";
import { PROMPT_STACKS, VARIANTS } from "../content/effects/types";
import { effectGroups, filterEffectModules } from "../lib/effect-catalog";
import { exportFile, publicEffectSpec, publicEffectUrl } from "../lib/effect-export";
import { effectGuide } from "../lib/effect-guide";
import { readEffectPageState } from "../lib/effect-url";
import { mcpGuide, quickStart } from "../lib/mcp/guide";
import { detailOutput, promptOutput, searchOutput } from "../lib/mcp/schemas";
import { getEffect, getEffectPrompt, searchEffects, ToolInputError } from "../lib/mcp/tools";
import { publicCatalog } from "../lib/public-catalog";
import { SITE_URL } from "../lib/site-info";

const catalog = publicCatalog();
const combinations = catalog.effects.reduce((sum, e) => sum + e.presets.length, 0)
  * PROMPT_STACKS.length * VARIANTS.length * catalog.locales.length;

test(`all ${combinations} MCP preset exports match the site and round-trip through complete links`, () => {
  let count = 0;
  for (const mod of livePromptModules) {
    const { spec } = mod;
    for (const { id, params } of effectPresets(spec)) {
      for (const stack of PROMPT_STACKS) for (const variant of VARIANTS) for (const lang of catalog.locales) {
        const result = getEffectPrompt({ slug: spec.slug, presetId: id, stack, variant, lang });
        const state = { params, stack, variant, promptLang: lang };
        const expected = publicEffectSpec(mod, state, SITE_URL);
        const { matchedPresetId, specUrl, promptUrl, ...actual } = result;
        promptOutput.parse(result);
        assert.deepEqual(actual, expected);
        assert.deepEqual(actual.params, params);
        assert.equal(matchedPresetId, id);
        assert.equal(actual.lang, lang);
        assert.equal(actual.name, spec.name[lang]);
        assert.equal(actual.prompt, exportFile(expected, "md").body);
        assert.equal(actual.checklist.length, 7);
        assert.deepEqual(actual.checklist, spec.checklist[lang]);
        assert.equal(actual.verification.status, spec.verified.status);
        const target = stack === "auto" ? null : spec.stacks[stack];
        assert.deepEqual(actual.dependencies, target?.deps ?? []);
        assert.deepEqual(actual.fileScope, {
          mode: variant === "retrofit" ? "existing" : target ? "create" : "auto",
          files: variant === "retrofit" ? [] : target?.files ?? [],
        });
        assert.equal(specUrl, publicEffectUrl(SITE_URL, mod, state, "spec.json"));
        assert.equal(promptUrl, publicEffectUrl(SITE_URL, mod, state, "prompt.md"));
        for (const url of [actual.presetUrl, specUrl, promptUrl]) {
          const parsed = new URL(url);
          assert.equal(parsed.origin, SITE_URL);
          assert.equal(parsed.searchParams.size, spec.params.length + 3);
          for (const [key, value] of Object.entries(params)) {
            assert.equal(parsed.searchParams.get(key), String(typeof value === "boolean" ? Number(value) : value));
          }
          assert.deepEqual(readEffectPageState(parsed.search, spec, "zh").state, state);
        }
        assert.deepEqual(getEffectPrompt({ presetUrl: actual.presetUrl }), result);
        count++;
      }
    }
  }
  assert.equal(count, combinations);
});

test("search paginates site results and detail localizes full guides without exposing internals", () => {
  assert.equal(searchEffects().items.length, 5);
  for (const [lang, query] of [["zh", "婚礼摄影工作室"], ["en", "wedding photography studio"]] as const) {
    const item = searchEffects({ query, lang, limit: 10 }).items.find(i => i.slug === "magnetic-button");
    assert.ok(item, `${lang} later scenario is searchable`);
    const spec = livePromptModules.find(({ spec }) => spec.slug === "magnetic-button")!.spec;
    assert.equal(item.description, spec.description[lang]);
    assert.deepEqual(item.tags, spec.tags);
    assert.deepEqual(item.scenarios, effectGuide("magnetic-button").scenarios.map(s => s[lang]));
    assert.equal(item.scenarios.length, 5);
  }
  for (const lang of catalog.locales) {
    for (const { id: group } of effectGroups) for (const query of ["", "购物车数量", "滚动 卡片", "cart 数量", "no-match-8431"]) {
      const expected = filterEffectModules(livePromptModules, query, group);
      const items = [];
      for (let offset = 0; offset <= expected.length; offset += 4) {
        const page = searchEffects({ query, lang, group, offset, limit: 4 });
        searchOutput.parse(page);
        assert.equal(page.total, expected.length);
        assert.equal(page.nextOffset, offset + 4 < expected.length ? offset + 4 : null);
        items.push(...page.items);
      }
      assert.deepEqual(items.map(i => i.slug), expected.map(m => m.spec.slug));
      for (const item of items) {
        const entry = catalog.effects.find(e => e.slug === item.slug)!;
        const spec = livePromptModules.find(({ spec }) => spec.slug === item.slug)!.spec;
        const scenarios = effectGuide(item.slug).scenarios.map(s => s[lang]);
        assert.equal(item.description, spec.description[lang]);
        assert.deepEqual(item.tags, spec.tags);
        assert.equal(item.scenario, entry.scenario[lang]);
        assert.equal(item.scenario, scenarios[0]);
        assert.deepEqual(item.scenarios, scenarios);
        assert.equal(item.previewUrl, entry.links.preview);
      }
    }
    for (const entry of catalog.effects) {
      const result = getEffect({ slug: entry.slug, lang });
      detailOutput.parse(result);
      const spec = livePromptModules.find(({ spec }) => spec.slug === entry.slug)!.spec;
      assert.equal(result.name, entry.name[lang]);
      assert.equal(result.description, spec.description[lang]);
      assert.deepEqual(result.tags, spec.tags);
      assert.deepEqual(result.presets, entry.presets.map(p => ({ ...p, label: p.label[lang] })));
      assert.deepEqual(result.params, entry.params.map(p => ({ ...p, label: p.label[lang] })));
      const guide = effectGuide(entry.slug);
      assert.deepEqual(result.guide, {
        scenarios: guide.scenarios.map(s => s[lang]), limit: guide.limit[lang],
        param: { ...guide.param, label: guide.param.label[lang] }, tip: guide.tip[lang],
        notes: guide.notes.map(n => n[lang]),
        related: guide.related.map(r => ({ slug: r.slug, name: r.name[lang], reason: r.reason[lang] })),
      });
      assert.doesNotMatch(JSON.stringify(result), /sourcePath|previewParams|existingSource|buildPrompt|components\/effects/);
    }
  }
});

const slug = "magnetic-button";
const url = SITE_URL + "/effects/" + slug;
test("one override preserves every other link setting, including the prompt language", () => {
  const bold = getEffectPrompt({ slug, presetId: "bold", lang: "en", variant: "compact", stack: "vue" });
  assert.equal(bold.matchedPresetId, "bold");
  assert.equal(getEffectPrompt({ slug, params: { scale: 1.035 } }).params.scale, 1.035);
  const changed = getEffectPrompt({ presetUrl: bold.presetUrl, params: { glow: false } });
  assert.deepEqual(changed.params, { ...bold.params, glow: false });
  assert.equal(changed.matchedPresetId, null);
  assert.deepEqual([changed.stack, changed.variant, changed.lang], ["vue", "compact", "en"]);
  assert.equal(getEffectPrompt({ presetUrl: changed.presetUrl, params: { glow: true } }).matchedPresetId, "bold");
  const partial = getEffectPrompt({ slug, params: { pull: 32 } });
  assert.deepEqual([partial.params.stiffness, partial.params.damping, partial.matchedPresetId], [260, 20, null]);
});

test("reject invalid inputs before defaults, normalization, or overrides can hide them", () => {
  const marker = "PRIVATE_" + crypto.randomUUID();
  const safe = (e: unknown) => e instanceof ToolInputError && !e.message.includes(marker);
  for (const arg of [{ limit: 0 }, { limit: 11 }, { limit: 1.2 }, { offset: -1 }, { offset: 0.1 },
    { query: "a".repeat(121) }, { group: marker }, { lang: "de" }, { extra: marker }]) {
    assert.throws(() => searchEffects(arg), safe);
  }
  assert.throws(() => getEffect({ slug: marker }), safe);
  assert.throws(() => getEffect({ slug, path: marker }), safe);
  assert.throws(() => getEffectPrompt({ slug: "submit-button", presetId: "bold" }), /snappy, default, relaxed/);
  for (const input of [
    {}, { slug: marker }, { slug, presetUrl: url }, { presetId: "bold", presetUrl: url },
    { slug, stack: marker }, { slug, variant: marker }, { slug, lang: marker }, { slug, presetId: marker },
    ...["existingSource", "code", "filePath", "callbackUrl", marker].map(key => ({ slug, [key]: marker })),
    ...[{ glow: 1 }, { glow: "0" }, { pull: "32" }, { pull: false }, { pull: NaN }, { pull: Infinity },
      { pull: -100 }, { pull: 500 }, { scale: 1.033 }, { [marker]: true }, JSON.parse('{"__proto__":1}')].map(params => ({ slug, params })),
    { slug: "drag-stepper", params: { distance: 23 } },
  ]) assert.throws(() => getEffectPrompt(input), safe);

  for (const presetUrl of [
    "", "/effects/" + slug, url.replace("https:", "http:"), url.replace("https://", "https://" + marker + "@"),
    url.replace(".com", ".com.invalid"), url.replace(".com", ".com:8080"), url.replace("/effects/", "/x/../effects/"),
    url + "/", url + "/spec.json", url + "/prompt.md", url + "#", url + "#" + marker, url + "/%2e%2e/" + slug,
    ...["pull=8&%70ull=32", "lang=en&lang=zh", "glow=true", "glow=2", "pull=", "pull=1e1", "pull=0x10",
      "pull=NaN", "pull=999", "scale=1.033", "stack=bad", "lang=fr", "variant=bad", "presetId=bold",
      "existingSource=" + marker, marker + "=1"].map(q => url + "?" + q),
  ]) assert.throws(() => getEffectPrompt({ presetUrl, params: { pull: 32 }, lang: "zh" }), safe);
});

test("published MCP instructions stay in sync", () => {
  const read = (path: string) => readFileSync("../../" + path, "utf8").replaceAll("\r\n", "\n");
  assert.equal(read("docs/mcp.md"), mcpGuide("zh"));
  assert.ok(read("README.md").includes(quickStart("zh")));
});

test("only browser navigations open the setup page and SDK GET stays stateless", async () => {
  const target = SITE_URL + "/mcp";
  const headers = { accept: "text/html,application/xhtml+xml", "sec-fetch-mode": "navigate" };
  const page = await GET(new Request(target, { headers }));
  assert.equal(page.status, 307);
  assert.equal(page.headers.get("location"), setupPath);
  assert.equal(page.headers.get("cache-control"), "no-store");
  const sdk = await GET(new Request(target, { headers: { accept: "text/event-stream" } }));
  assert.equal(sdk.status, 405);
  assert.equal(sdk.headers.get("location"), null);
  assert.equal((await GET(new Request(target, { headers: { ...headers, origin: "null" } }))).status, 403);
});

test("agent instructions use the current loopback port and never ask to build the web app", async () => {
  const local = "http://127.0.0.1:3100";
  const endpoint = local + "/mcp";
  assert.equal(setupOrigin("https://feelcurve.com.invalid"), SITE_URL);
  assert.equal(setupOrigin("http://localhost:3158"), "http://localhost:3158");
  const settings = clientSettings(endpoint);
  assert.equal(JSON.parse(settings.Cursor).mcpServers.feelcurve.url, endpoint);
  for (const lang of catalog.locales) {
    const url = "http://localhost:3100/mcp.md?setup=1&lang=" + lang;
    const read = (host: string) => markdown(new Request(url, {
      headers: { host, "x-forwarded-host": "invalid.example" },
    })).text();
    const instructions = await read("127.0.0.1:3100");
    assert.equal(instructions, installInstructions(lang, local));
    assert.equal(await read("proxy.invalid"), installInstructions(lang, SITE_URL));
    for (const value of Object.values(settings)) assert.ok(instructions.includes(value));
    assert.doesNotMatch(instructions, /npm ci|build:web|3158|invalid\.example/);
  }
});

test("the SDK route resolves links offline and never logs or reflects private fields", async t => {
  const marker = "private-" + crypto.randomUUID();
  const fetchSpy = t.mock.method(globalThis, "fetch", () => { throw new Error("Unexpected outbound request"); });
  const logs = ["debug", "warn", "error", "log", "info"].map(level =>
    t.mock.method(console, level as "log", () => {}));
  const request = async (args: object, origin?: string) => {
    const res = await POST(new Request("http://127.0.0.1:3158/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json", accept: "application/json, text/event-stream",
        host: "127.0.0.1:3158", "x-forwarded-host": marker, ...(origin && { origin }),
      },
      body: JSON.stringify({
        jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_effect_prompt", arguments: args },
      }),
    }));
    const text = await res.text();
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(res.headers.get("x-robots-tag"), "noindex");
    assert.ok(!text.includes(marker));
    return { status: res.status, text };
  };
  assert.equal((await request({ slug }, SITE_URL + ".invalid")).status, 403);
  assert.ok((await request({ presetUrl: url }, SITE_URL)).text.includes(url));
  for (const input of [
    { presetUrl: "https://" + marker + ".invalid/effects/" + slug },
    { slug, existingSource: marker }, { slug, params: { [marker]: marker } }, { slug, [marker]: marker },
  ]) {
    const { status, text } = await request(input);
    assert.equal(status, 200);
    assert.match(text, /"isError":true/);
  }
  assert.equal(fetchSpy.mock.callCount(), 0);
  for (const log of logs) assert.equal(log.mock.callCount(), 0);
});
