import { HomeView } from "@/components/site/HomeView";
import { PageSeo } from "@/components/site/PageSeo";
import { homePage, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(homePage);

export default function HomePage() {
  return (
    <>
      <PageSeo page={homePage} />
      <HomeView />
    </>
  );
}
