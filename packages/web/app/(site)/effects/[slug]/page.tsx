import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { effectGuide } from "@/lib/effect-guide";
import { EffectView } from "@/components/detail/EffectView";
import { serverModules, getArtifact,catalogSnapshot } from "@/lib/catalog-server";
import { livePromptModules } from "@/content/effects/prompt-modules";
import { sourceDependencies } from "@/lib/source-dependencies";
import { readEffectSource } from "@/lib/effect-source";
import { PageSeo } from "@/components/site/PageSeo";
import { effectPage, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const modules = await serverModules();
  const module = modules.find(m=>m.spec.slug===slug);
  if (!module) notFound();
  if (module.spec.status !== "live") return { robots: { index: false } };
  return pageMetadata(effectPage(module.spec));
}

export default async function EffectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const modules = await serverModules();
  const module = modules.find(m=>m.spec.slug===slug);
  if (!module) notFound();

  // Read the exact package-relative path declared by the spec. The helper
  // rejects absolute paths and any path escaping `components/`.
  const snapshot=await catalogSnapshot();
  const content=snapshot.initialized?snapshot.items.find(m=>m.slug===slug)?.content:null;
  const id=module.spec.catalog?.packageId;
  const artifact=id?await getArtifact(slug,id):null;
  const spec=livePromptModules.find(m=>m.spec.slug===slug)?.spec;
  const sourceCode=artifact?artifact.source:spec?await readEffectSource(spec.sourcePath):"";

  return (
    <>
      {module.spec.status === "live" && <PageSeo page={effectPage(module.spec)} />}
      <EffectView
        slug={slug}
        content={content}
        sourceCode={sourceCode}
        dependencies={artifact||!spec?{packageInfo:artifact?.info,direct:[],indirect:[],packages:[...(artifact?.info?.runtime==="dom"?[]:["react"]),...Object.keys(artifact?.info?.imports??{})],alias:false,localeType:false,theme:false,stageLight:false}:sourceDependencies(spec)}
        license={artifact?.license}
        guide={module.spec.status === "live" ? effectGuide(slug,modules) : null}
      />
    </>
  );
}
