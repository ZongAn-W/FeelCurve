import assert from "node:assert/strict";
import test from "node:test";
import { GET as markdown } from "../app/(site)/effects/[slug]/prompt.md/route";
import { GET as json } from "../app/(site)/effects/[slug]/spec.json/route";
import { livePromptModules } from "../content/effects/prompt-modules";
import { defaultParams, normalizeParams, PROMPT_STACKS, VARIANTS } from "../content/effects/types";
import { buildEffectUrl, readEffectPageState } from "../lib/effect-url";
import { exportAll, exportFile, publicEffectSpec, publicEffectUrl } from "../lib/effect-export";

const origin = "https://feelcurve.com";
const languages = ["zh", "en"] as const;
const count = livePromptModules.length * PROMPT_STACKS.length * VARIANTS.length * languages.length;

test("preset URLs retain loopback hosts and use the public origin behind a proxy", async () => {
  const slug = "magnetic-button";
  for (const [host, expected] of [
    ["127.0.0.1:3147", "http://127.0.0.1:3147"],
    ["localhost:3000", "http://localhost:3000"],
    ["feelcurve.com", origin],
  ]) {
    const request = new Request("http://localhost:3000/effects/magnetic-button/spec.json", { headers: { host } });
    const result = await json(request, { params: Promise.resolve({ slug }) });
    assert.equal(new URL((await result.json()).presetUrl).origin, expected);
  }
});

test(`all ${count} tuned exports round-trip and match both GET handlers`, async () => {
  let tested = 0;
  const marker = "PRIVATE_SOURCE_" + crypto.randomUUID();
  for (const module of livePromptModules) {
    const { spec, buildPrompt } = module;
    const { slug } = spec;
    const params = normalizeParams(spec, Object.fromEntries(spec.params.map(p => [
      p.key, p.kind === "boolean" ? !p.default : p.default === p.min ? p.max : p.min,
    ])));
    assert.notDeepEqual(params, defaultParams(spec), slug);
    const context = { params: Promise.resolve({ slug }) };
    const batch = exportAll(module, params).body;
    assert.equal(batch.includes(marker), false);
    for (const stack of PROMPT_STACKS) {
      for (const variant of VARIANTS) {
        for (const lang of languages) {
          // Even a structurally compatible object with private fields must be safe.
          const state = { params, stack, variant, promptLang: lang, existingSource: marker };
          const data = publicEffectSpec(module, state, origin);
          const md = exportFile(data, "md");
          const file = exportFile(data, "json");
          const parsed = JSON.parse(file.body);
          const args = { params, stack, variant, lang };
          const prompt = buildPrompt(args);
          assert.equal(md.body, prompt);
          assert.notEqual(prompt, buildPrompt({ ...args, params: defaultParams(spec) }), md.name);
          assert.ok(batch.includes(prompt));
          assert.equal(parsed.prompt, md.body);
          assert.equal(md.name, `${slug}.${stack}.${variant}.${lang}.md`);
          assert.equal(file.name, md.name.replace(/\.md$/, ".json"));
          assert.equal(parsed.schemaVersion, 1);
          assert.equal(parsed.slug, slug);
          assert.equal(parsed.name, spec.name[lang]);
          assert.deepEqual(parsed.params, params);
          for (const p of spec.params) assert.equal(typeof parsed.params[p.key], p.kind);
          assert.equal(parsed.checklist.length, 7);
          assert.deepEqual(parsed.checklist, spec.checklist[lang]);
          assert.equal(parsed.verification.status, spec.verified.status);
          assert.equal(parsed.verification.note, spec.verified.note?.[lang]);
          assert.deepEqual(parsed.dependencies, stack === "auto" ? [] : spec.stacks[stack].deps);
          assert.deepEqual(parsed.fileScope, {
            mode: variant === "retrofit" ? "existing" : stack === "auto" ? "auto" : "create",
            files: variant === "retrofit" || stack === "auto" ? [] : spec.stacks[stack].files,
          });
          if (variant === "retrofit") {
            assert.ok(buildPrompt({ ...args, existingSource: marker }).includes(marker));
          }
          const share = buildEffectUrl(`${origin}/effects/${slug}`, spec, state);
          assert.equal(parsed.presetUrl, share);
          const ai = publicEffectUrl(origin, module, state, "prompt.md");
          const api = publicEffectUrl(origin, module, state, "spec.json");
          for (const url of [share, ai, api]) {
            assert.deepEqual(readEffectPageState(new URL(url).search, spec, "zh").state,
              { params, stack, variant, promptLang: lang });
          }
          for (const value of [md.body, file.body, share, ai, api]) assert.ok(!value.includes(marker));
          assert.equal(await (await markdown(new Request(ai), context)).text(), md.body);
          assert.equal(await (await json(new Request(api), context)).text(), file.body);
          tested++;
        }
      }
    }
  }
  assert.equal(tested, count);
});

test("GET uses the shared normalizer, rejects missing effects and ignores private input", async () => {
  const slug = "magnetic-button";
  const params = Promise.resolve({ slug });
  const invalid = "?radius=999&pull=abc&glow=maybe&stack=nope&lang=fr&variant=x&existingSource=SECRET";
  for (const [handler, type] of [[markdown, "text/markdown"], [json, "application/json"]] as const) {
    const req = new Request(origin + "/effects/" + slug + invalid);
    const response = await handler(req, { params });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), type + "; charset=utf-8");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("x-robots-tag"), "noindex");
    const text = await response.text();
    assert.ok(!text.includes("SECRET"));
    if (handler === json) {
      const data = JSON.parse(text);
      assert.deepEqual([data.stack, data.variant, data.lang], ["react", "full", "zh"]);
      assert.deepEqual([data.params.radius, data.params.pull, data.params.glow], [220, 16, true]);
    }
    const missing = await handler(req, { params: Promise.resolve({ slug: "missing" }) });
    assert.equal(missing.status, 404);
    assert.equal(missing.headers.get("x-robots-tag"), "noindex");
  }
});
