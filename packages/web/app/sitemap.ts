import type { MetadataRoute } from "next";

import { liveModules } from "@/content/effects/registry";
import { effectPage, homePage, libraryPage, mcpPage } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // Omit lastmod until we have real per-page edit dates.
  return [
    { url: homePage.url },
    { url: libraryPage.url },
    { url: mcpPage.url },
    ...liveModules.map(({ spec }) => ({ url: effectPage(spec).url })),
  ];
}
