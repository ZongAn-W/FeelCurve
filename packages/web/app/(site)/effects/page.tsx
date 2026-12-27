import { connection } from "next/server";
import { EffectLibrary } from "@/components/site/EffectLibrary";
import { SiteFooter } from "@/components/site/SiteFooter";
import { TopBar } from "@/components/site/TopBar";
import { PageSeo } from "@/components/site/PageSeo";
import { libraryPage, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(libraryPage);

export default async function EffectsPage() {
  // Render the requested filters in the initial HTML, including shared catalog links.
  await connection();
  return (
    <>
      <PageSeo page={libraryPage} />
      <TopBar />
      <main className="min-h-screen">
        <EffectLibrary />
      </main>
      <SiteFooter />
    </>
  );
}
