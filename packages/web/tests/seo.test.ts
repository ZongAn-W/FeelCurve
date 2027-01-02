import assert from "node:assert/strict";
import test from "node:test";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { liveModules } from "../content/effects/registry";
import { officialModules } from "../lib/catalog-runtime";
import { effectCopy } from "../content/seo";
import { shareImage, SITE_URL } from "../lib/site-info";
import {
  effectPage, homePage, libraryPage, mcpPage, pageMetadata,
  serializeStructuredData, siteVerification,
} from "../lib/seo";

const effects = liveModules.map(({ spec }) => effectPage(spec));
const pages = [homePage, libraryPage, mcpPage, ...effects];
const officialEffects = officialModules.map(({ spec }) => effectPage(spec));
const officialPages = [homePage, libraryPage, mcpPage, ...officialEffects];

test("each live effect has its own search copy in both languages", () => {
  assert.deepEqual(Object.keys(effectCopy).sort(), liveModules.map(({ spec }) => spec.slug).sort());
  for (const lang of ["zh", "en"] as const) {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const { url, copy } of pages) {
      const { title, description } = copy[lang];
      assert.ok(title.includes("FeelCurve"), url);
      assert.ok(description.trim(), url);
      assert.ok(!titles.has(title), title);
      assert.ok(!descriptions.has(description), description);
      titles.add(title);
      descriptions.add(description);
    }
  }
});

test("robots and sitemap lead to the same clean URLs as search and social metadata", async () => {
  assert.equal(robots().sitemap, SITE_URL + "/sitemap.xml");
  assert.equal(shareImage.url, SITE_URL + "/opengraph-image");
  const expected = [
    SITE_URL + "/",
    SITE_URL + "/effects",
    SITE_URL + "/mcp/setup",
    ...officialModules.map(({ spec }) => SITE_URL + "/effects/" + spec.slug),
  ];
  assert.deepEqual((await sitemap()).map(({ url }) => url), expected);
  assert.equal(new Set(expected).size, officialPages.length);
  for (const [i, page] of officialPages.entries()) {
    const meta = pageMetadata(page);
    assert.equal(meta.alternates?.canonical, expected[i]);
    assert.equal(meta.openGraph?.url, expected[i]);
    for (const target of [meta, meta.openGraph, meta.twitter]) {
      assert.equal(target?.title, page.copy.zh.title);
      assert.equal(target?.description, page.copy.zh.description);
    }
    assert.deepEqual(meta.openGraph?.images, [shareImage]);
    assert.deepEqual(meta.twitter?.images, [shareImage]);
  }
});

test("structured data links the site, library, and individual effects", () => {
  const site = JSON.parse(serializeStructuredData(homePage));
  assert.equal(site["@type"], "WebSite");
  for (const page of [libraryPage, ...effects]) {
    const data = JSON.parse(serializeStructuredData(page));
    assert.equal(data.isPartOf["@id"], site["@id"]);
    assert.equal(data.url, page.url);
    const trail = page === libraryPage ? [homePage, libraryPage] : [homePage, libraryPage, page];
    assert.equal(data["@type"], page === libraryPage ? "CollectionPage" : "WebPage");
    assert.deepEqual(data.breadcrumb.itemListElement, trail.map(({ name, url }, i) => ({
      "@type": "ListItem", position: i + 1, name, item: url,
    })));
  }
  const name = "A </script> B";
  const json = serializeStructuredData({ ...effects[0], name });
  assert.ok(!json.includes("<"));
  assert.equal(JSON.parse(json).breadcrumb.itemListElement.at(-1).name, name);
});

test("verification tags are optional and use the provider names", () => {
  assert.equal(siteVerification({ GOOGLE_SITE_VERIFICATION: " " }), undefined);
  assert.deepEqual(siteVerification({
    GOOGLE_SITE_VERIFICATION: " google ",
    BING_SITE_VERIFICATION: "bing",
    BAIDU_SITE_VERIFICATION: "baidu",
  }), { google: "google", other: { "msvalidate.01": "bing", "baidu-site-verification": "baidu" } });
});
