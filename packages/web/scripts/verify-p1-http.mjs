// Run with Node 22+ against a local production build.
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const base = new URL(process.env.VERIFY_BASE ?? "http://127.0.0.1:3158").origin;
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname));
const marker = crypto.randomUUID();
async function get(link, options) {
  const url = new URL(link, base);
  const res = await fetch(base + url.pathname + url.search, { redirect: "error", ...options });
  assert.equal(res.status, 200, url.pathname);
  const body = await res.text();
  assert.ok(!body.includes(marker));
  return { body, headers: res.headers };
}
const { body, headers } = await get("/catalog.json");
assert.match(headers.get("content-type"), /^application\/json; charset=utf-8/i);
assert.match(headers.get("cache-control"), /max-age=0/);
assert.doesNotMatch(body, /sourcePath|existingSource|checklist|buildPrompt|previewParams|components\/effects|process\.env|fileScope/);
assert.equal((await get("/catalog.json?lang=en&existingSource=" + marker, { headers: {
  "x-forwarded-host": marker + ".invalid", "x-forwarded-proto": "http",
  "accept-language": "en", cookie: "test=" + marker,
} })).body, body);
const catalog = JSON.parse(body);
const { count, effects, siteUrl } = catalog;
assert.equal(count, effects.length);
assert.equal(new Set(effects.map(e => e.slug)).size, count);
let related = 0;
for (const item of effects) {
  const { slug, name, links, relatedSlugs, presets } = item;
  for (const link of Object.values(links)) assert.equal(new URL(link).origin, siteUrl);
  const html = (await get(links.preview)).body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.ok(html.includes("<h1>" + name.zh + "</h1>"), slug);
  assert.ok(html.includes('rel="canonical" href="' + links.preview + '"'), slug);
  const guideStart = html.indexOf("data-guide");
  const relatedStart = html.indexOf("data-related");
  assert.ok(guideStart > 0 && relatedStart > guideStart, slug);
  const guide = html.slice(guideStart, relatedStart);
  for (const text of ["适用场景", "接入说明", item.scenario.zh, "React"]) assert.ok(guide?.includes(text), slug + text);
  const end = html.match(/<section [^>]*data-related[^>]*>([\s\S]+?)<\/section>/)?.[1];
  assert.ok(end?.includes("相关动效"), slug);
  const targets = [...end.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(targets, relatedSlugs.map(s => "/effects/" + s));
  for (const other of relatedSlugs) {
    const target = effects.find(e => e.slug === other);
    assert.ok(target && end.includes(target.name.zh));
    related++;
  }
  const spec = JSON.parse((await get(links.spec)).body);
  assert.deepEqual([spec.slug, spec.lang, spec.stack, spec.variant], [slug, "zh", "react", "full"]);
  assert.deepEqual(spec.params, presets[1].params);
  assert.equal(spec.checklist.length, 7);
  assert.equal(spec.prompt, (await get(links.prompt)).body);
}
for (const suffix of ["", "/spec.json", "/prompt.md"]) {
  assert.equal((await fetch(base + "/effects/unknown-p1" + suffix)).status, 404);
}
for (const variant of ["full", "retrofit"]) {
  const query = "?glow=0&lang=en&stack=auto&variant=" + variant + "&existingSource=" + marker;
  const links = effects.find(e => e.slug === "magnetic-button").links;
  const spec = JSON.parse((await get(links.spec + query, { headers: { "x-forwarded-host": marker } })).body);
  assert.equal(spec.params.glow, false);
  assert.equal(spec.fileScope.mode, variant === "full" ? "auto" : "existing");
  assert.equal(spec.prompt, (await get(links.prompt + query)).body);
}
const readme = readFileSync(new URL("../../../README.md", import.meta.url), "utf8");
const example = readme.split("## 编程助手读取动效")[1].split("```js")[1].split("```")[0];
execFileSync(process.execPath, ["--input-type=module", "-", base], { input: example, stdio: ["pipe", "inherit", "inherit"] });
console.log({ base, count, links: count * 3, related, bytes: Buffer.byteLength(body),
  gzip: gzipSync(body).length, cache: headers.get("cache-control") });
