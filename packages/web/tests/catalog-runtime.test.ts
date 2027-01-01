import assert from "node:assert/strict";
import test from "node:test";
import { example } from "../components/admin/catalog/example";
import { livePromptModules } from "../content/effects/prompt-modules";
import { defaultParams, PROMPT_STACKS, VARIANTS } from "../content/effects/types";
import { runtimeModules, moduleFromContent } from "../lib/catalog-runtime";
import { catalogTools } from "../lib/mcp/tools";
import { publicCatalog } from "../lib/public-catalog";
import { effectResponse } from "../lib/effect-response";
import { effectPage } from "../lib/seo";
import { guides } from "../content/effects/guides";
import { presetOverrides } from "../content/effects/presets";
import { effectCopy } from "../content/seo";
import { searchTerms } from "../content/effects/search-terms";

test("all built-ins retain their 30 prompt variants after an editorial round trip", () => {
  for (const original of livePromptModules) {
    const { spec } = original;
    const slug = spec.slug;
    const restored = moduleFromContent(
      JSON.parse(
        JSON.stringify({
          spec,
          guide: guides[slug],
          presets: presetOverrides[slug],
          search: searchTerms[slug],
          seo: effectCopy[slug],
          templates: {},
          packageId: null,
        }),
      ),
    );
    for (const stack of PROMPT_STACKS)
      for (const variant of VARIANTS)
        for (const lang of ["zh", "en"] as const) {
          const args = { stack, variant, lang, params: defaultParams(spec) };
          assert.equal(
            restored.buildPrompt(args),
            original.buildPrompt(args),
            [slug, stack, variant, lang].join(" "),
          );
        }
  }
});
test("a published package drives search, SEO, presets, prompts and MCP without loading its demo", async () => {
  const slug = "runtime-switch",
    content = example(slug);
  content.packageId = "artifact";
  content.templates = {
    "en.all.all": "Base {{original}}",
    "en.vue.all": "Stack {{params}}",
    "en.vue.compact": "Tweaked {{param.distance}}",
  };
  const list = runtimeModules({ initialized: true, featured: [slug], items: [{ slug, content }] });
  const tools = catalogTools(list);
  assert.equal(tools.searchEffects({ query: "Autosave" }).items[0].slug, slug);
  assert.equal(tools.getEffect({ slug, lang: "en" }).guide.related.length, 0);
  assert.equal(effectPage(list[0].spec).copy.en.title, content.spec.name.en);
  assert.equal(publicCatalog(list).count, 1);
  assert.equal(effectResponse(new Request("http://localhost/"), "magnetic-button", "md", list).status, 404);
  for (const stack of PROMPT_STACKS)
    for (const variant of VARIANTS)
      for (const lang of ["zh", "en"] as const) {
        const data = tools.getEffectPrompt({ slug, stack, variant, lang, params: { distance: 60 } });
        assert.match(data.prompt, /60\s?px/);
        assert.doesNotMatch(data.prompt, /undefined|\{\{/);
        const args = { stack, variant, lang, params: data.params };
        const rendered = list[0].buildPrompt(args);
        assert.equal(rendered, data.prompt);
        assert.equal(await effectResponse(new Request(data.promptUrl), slug, "md", list).text(), rendered);
        if (lang === "en")
          assert.ok(
            rendered.startsWith(
              stack === "vue" ? (variant === "compact" ? "Tweaked 60" : "Stack ") : "Base ",
            ),
          );
        if (variant === "retrofit")
          assert.ok(
            list[0].buildPrompt({ ...args, existingSource: "private snippet" }).includes("private snippet"),
          );
      }
  assert.equal(tools.getEffectPrompt({ slug, presetId: "quick" }).params.duration, 140);
});
