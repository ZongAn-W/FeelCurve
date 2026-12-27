import type { Metadata } from "next";
import { connection } from "next/server";
import { EffectLibrary } from "@/components/site/EffectLibrary";
import { SiteFooter } from "@/components/site/SiteFooter";
import { TopBar } from "@/components/site/TopBar";

export const metadata: Metadata = {
  title: "效果库 · Effect library · FeelCurve",
  description: "搜索和试玩动效，调整参数后复制提示词。Browse effects, try live demos, and copy prompts with your settings.",
  alternates: { canonical: "/effects" },
};

export default async function EffectsPage() {
  // Render the requested filters in the initial HTML, including shared catalog links.
  await connection();
  return (
    <>
      <TopBar />
      <main className="min-h-screen">
        <EffectLibrary />
      </main>
      <SiteFooter />
    </>
  );
}
