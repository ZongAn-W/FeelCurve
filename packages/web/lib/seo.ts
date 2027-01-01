import type { Metadata } from "next";
import type { EffectSpec } from "@/content/effects/types";
import { effectCopy, homeCopy, libraryCopy, type SearchCopy } from "@/content/seo";
import { shareImage, SITE_NAME, SITE_URL } from "./site-info";
import { dict } from "./i18n";
import { setupPath } from "./mcp/setup";

export type SearchPage = {
  url: string;
  name: string;
  copy: SearchCopy;
};

export const homePage: SearchPage = { url: SITE_URL + "/", name: SITE_NAME, copy: homeCopy };
export const libraryPage: SearchPage = { url: SITE_URL + "/effects", name: "效果库", copy: libraryCopy };
export const mcpPage: SearchPage = {
  url: SITE_URL + setupPath, name: "FeelCurve MCP",
  copy: {
    zh: { title: `FeelCurve MCP · ${dict.zh.mcp.title}`, description: dict.zh.mcp.intro },
    en: { title: `FeelCurve MCP · ${dict.en.mcp.title}`, description: dict.en.mcp.intro },
  },
};

export function effectPage(spec: EffectSpec): SearchPage {
  const copy = spec.catalog?.seo ?? effectCopy[spec.slug];
  if (!copy) throw new Error("Missing search copy for " + spec.slug);
  return { url: libraryPage.url + "/" + spec.slug, name: spec.name.zh, copy };
}

// Shared URLs render in Chinese on the server, including social link previews.
export function pageMetadata({ url, copy }: SearchPage): Metadata {
  const { title, description } = copy.zh;
  const images = [shareImage];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "zh_CN",
      url,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function siteVerification(env: Record<string, string | undefined>): Metadata["verification"] {
  const google = env.GOOGLE_SITE_VERIFICATION?.trim();
  const bing = env.BING_SITE_VERIFICATION?.trim();
  const baidu = env.BAIDU_SITE_VERIFICATION?.trim();
  const other: Record<string, string> = {};
  if (bing) other["msvalidate.01"] = bing;
  if (baidu) other["baidu-site-verification"] = baidu;
  if (!google && !bing && !baidu) return undefined;
  return { google: google || undefined, other };
}

function structuredData(page: SearchPage) {
  const context = "https://schema.org";
  const siteId = homePage.url + "#website";
  const description = page.copy.zh.description;
  if (page.url === homePage.url) {
    return {
      "@context": context,
      "@type": "WebSite",
      "@id": siteId,
      name: SITE_NAME,
      alternateName: "FeelCurve 手感",
      url: homePage.url,
      description,
      inLanguage: ["zh-CN", "en"],
    };
  }

  const library = page.url === libraryPage.url;
  const trail = library ? [homePage, libraryPage] : [homePage, libraryPage, page];
  return {
    "@context": context,
    "@type": library ? "CollectionPage" : "WebPage",
    name: page.copy.zh.title,
    description,
    url: page.url,
    inLanguage: "zh-CN",
    isPartOf: { "@id": siteId },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: trail.map(({ name, url }, index) => ({
        "@type": "ListItem", position: index + 1, name, item: url,
      })),
    },
  };
}

export function serializeStructuredData(page: SearchPage) {
  return JSON.stringify(structuredData(page)).replace(/</g, "\\u003c");
}
