import type { MetadataRoute } from "next";

import { serverModules } from "@/lib/catalog-server";
import { effectPage, homePage, libraryPage, mcpPage } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const liveModules = await serverModules();
  // Omit lastmod until we have real per-page edit dates.
  return [
    { url: homePage.url },
    { url: libraryPage.url },
    { url: mcpPage.url },
    ...liveModules.map(({ spec }) => ({ url: effectPage(spec).url })),
  ];
}
