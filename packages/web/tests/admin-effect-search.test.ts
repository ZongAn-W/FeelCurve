import assert from "node:assert/strict";
import test from "node:test";
import { adminEffects } from "../lib/admin-effects";
import { effectReportHref, matchingEffectSlugs } from "../lib/admin-effect-search";

test("effect search omits complete matches, preserves empty results, and combines name with category", () => {
  assert.equal(matchingEffectSlugs("", "all"), undefined);
  for (const term of ["a", "the", "MAGNETIC", "磁吸"]) {
    const expected = adminEffects.filter((item) =>
      [item.name.zh, item.name.en, item.tagline.zh, item.tagline.en, item.slug]
        .some((value) => value.toLowerCase().includes(term.toLowerCase())));
    const result = matchingEffectSlugs(term, "all");
    if (expected.length === adminEffects.length) assert.equal(result, undefined);
    else assert.deepEqual(result?.split(","), expected.map((item) => item.slug));
  }
  const { group, slug } = adminEffects[0];
  assert.ok(matchingEffectSlugs(slug, group)?.split(",").includes(slug));
  assert.equal(matchingEffectSlugs("missing-effect-zzzz", group), "none");
});

test("effect drill-down keeps the source alongside the selected dates", () => {
  const href = "/admin/effects/nav-indicator";
  assert.equal(effectReportHref(href, "all"), href);
  assert.equal(effectReportHref(href, "web"), href + "?source=web");
  assert.equal(effectReportHref(href + "?range=yesterday", "mcp"), href + "?range=yesterday&source=mcp");
});
