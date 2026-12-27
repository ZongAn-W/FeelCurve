import { serializeStructuredData, type SearchPage } from "@/lib/seo";
import { LocalizedMetadata } from "./LocalizedMetadata";

export function PageSeo({ page }: { page: SearchPage }) {
  const json = serializeStructuredData(page);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      <LocalizedMetadata copy={page.copy} />
    </>
  );
}
