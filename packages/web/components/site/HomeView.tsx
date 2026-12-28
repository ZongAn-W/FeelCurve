"use client";

import { TopBar } from "@/components/site/TopBar";
import { HomeHero, WorkbenchDemo } from "@/components/site/HomeHero";
import { FeaturedEffects } from "@/components/site/FeaturedEffects";
import { TrustBand } from "@/components/site/TrustBand";
import { HandoffSection } from "@/components/site/HandoffSection";
import { FaqSection } from "@/components/site/FaqSection";
import { SiteFooter } from "@/components/site/SiteFooter";

export function HomeView() {
  return (
    <div className="min-h-screen">
      <TopBar />
      <main>
        <HomeHero />
        <FeaturedEffects />
        <WorkbenchDemo />
        <TrustBand />
        <HandoffSection />
        <FaqSection />
      </main>
      <SiteFooter />
    </div>
  );
}
