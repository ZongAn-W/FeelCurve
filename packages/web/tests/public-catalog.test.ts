import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../app/catalog.json/route";
import { effectPresets } from "../content/effects/presets";
import { officialModules } from "../lib/catalog-runtime";
import { searchTerms } from "../content/effects/search-terms";
import { defaultParams, normalizeParams, PROMPT_STACKS, VARIANTS } from "../content/effects/types";
import { effectGroups, getEffectGroup } from "../lib/effect-catalog";
import { effectGuide } from "../lib/effect-guide";
import { publicCatalog } from "../lib/public-catalog";
import { SITE_URL } from "../lib/site-info";

test("catalog exposes only selected live metadata in registration order", async () => {
const data = publicCatalog(officialModules);
  const serialized = JSON.stringify(data);
  assert.equal(serialized, JSON.stringify(publicCatalog(officialModules)));
  assert.equal(await (await GET()).text(), serialized);
  assert.equal(data.schemaVersion, 1);
  assert.equal(data.siteUrl, SITE_URL);
  assert.deepEqual(data.promptStacks, PROMPT_STACKS);
  assert.deepEqual(data.variants, VARIANTS);
  assert.deepEqual(data.locales, ["zh", "en"]);
  assert.deepEqual(data.groups, effectGroups.filter(g => g.id !== "all"));
  assert.equal(data.count, officialModules.length);
  assert.equal(data.count, 202);
  const slugs = data.effects.map(e => e.slug);
  assert.deepEqual(slugs, officialModules.map(m => m.spec.slug));
  assert.ok(slugs.includes("prism-orbit"));
  assert.ok(!slugs.includes("native-switch"));
  assert.ok(!slugs.includes("react-switch"));
  assert.equal(new Set(slugs).size, data.count);
  for (const [i, entry] of data.effects.entries()) {
    const { spec } = officialModules[i];
    const { slug } = spec;
    const guide = effectGuide(slug, officialModules);
    assert.deepEqual(entry, {
      slug, name: spec.name, tagline: spec.tagline, category: spec.category,
      group: getEffectGroup(spec), tags: spec.tags, searchTerms: spec.catalog?.search ?? searchTerms[slug],
      params: spec.params, presets: effectPresets(spec), scenario: guide.scenarios[0],
      relatedSlugs: guide.related.map(r => r.slug), verification: { status: spec.verified.status },
      links: {
        preview: SITE_URL + "/effects/" + slug,
        spec: SITE_URL + "/effects/" + slug + "/spec.json",
        prompt: SITE_URL + "/effects/" + slug + "/prompt.md",
      },
    });
    assert.ok(data.groups.some(group => group.id === entry.group));
    assert.equal(entry.presets.length, 3);
    assert.deepEqual(entry.presets[1].params, defaultParams(spec));
    for (const { params } of entry.presets) {
      assert.deepEqual(normalizeParams(spec, params), params);
      for (const def of entry.params) {
        const value = params[def.key];
        assert.equal(typeof value, def.kind);
        if (def.kind === "number" && typeof value === "number") {
          assert.ok(value >= def.min && value <= def.max);
          const n = (value - def.min) / def.step;
          assert.ok(Math.abs(n - Math.round(n)) < 1e-8);
        }
      }
    }
  }
  assert.doesNotMatch(serialized, /sourcePath|existingSource|"checklist":|buildPrompt|previewParams|components\/effects|[A-Z]:\\\\|process\.env/);
});
