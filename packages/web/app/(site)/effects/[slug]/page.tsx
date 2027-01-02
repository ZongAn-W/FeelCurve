import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { effectGuide } from "@/lib/effect-guide";
import { EffectView } from "@/components/detail/EffectView";
import { serverModules, getArtifact,catalogSnapshot } from "@/lib/catalog-server";
import { livePromptModules } from "@/content/effects/prompt-modules";
import { publicInstalledOfficialContent } from "@/content/effects/official-visibility";
import { sourceDependencies } from "@/lib/source-dependencies";
import { readEffectSource } from "@/lib/effect-source";
import { PageSeo } from "@/components/site/PageSeo";
import { effectPage, pageMetadata } from "@/lib/seo";

// Official pages are generated at build time and refreshed in the background.
// A protected revalidation notification can refresh them immediately after a
// publish. User-only slugs are rendered on demand and cached the same way.
export const revalidate = 60;
export const dynamicParams = true;

export function generateStaticParams() {
  const native = livePromptModules.map((module) => module.spec);
  const nativeSlugs = new Set(native.map((spec) => spec.slug));
  const installed = publicInstalledOfficialContent
    .map((content) => content.spec)
    .filter((spec) => !nativeSlugs.has(spec.slug));
  return [...native, ...installed]
    .filter((spec) => spec.status === "live")
    .map((spec) => ({ slug: spec.slug }));
}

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
  const item = snapshot.initialized ? snapshot.items.find((entry) => entry.slug === slug) : undefined;
  // Source downloads for official components are local to the site. Only a
  // published user-code version reads the package source endpoint.
  const id = item?.codeSource === "user" ? item.content?.packageId ?? module.spec.catalog?.packageId : undefined;
  const artifact = id ? await getArtifact(slug, id) : null;
  const spec = module.spec;
  const sourceCode = artifact ? artifact.source : await readEffectSource(spec.sourcePath);

  return (
    <>
      {module.spec.status === "live" && <PageSeo page={effectPage(module.spec)} />}
      <EffectView
        slug={slug}
        content={content}
        runtime={item}
        sourceCode={sourceCode}
        dependencies={artifact ? {packageInfo:artifact.info,direct:[],indirect:[],packages:[...(artifact.info.runtime==="dom"?[]:["react"]),...Object.keys(artifact.info.imports??{})],alias:false,localeType:false,theme:false,stageLight:false} : sourceDependencies(spec)}
        license={artifact?.license}
        guide={module.spec.status === "live" ? effectGuide(slug,modules) : null}
      />
    </>
  );
}
