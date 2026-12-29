import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { effectGuide } from "@/lib/effect-guide";
import { EffectView } from "@/components/detail/EffectView";
import { effectModules, getEffectModule } from "@/content/effects/registry";
import { sourceDependencies } from "@/lib/source-dependencies";
import { readEffectSource } from "@/lib/effect-source";
import { PageSeo } from "@/components/site/PageSeo";
import { effectPage, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return effectModules.map((module) => ({ slug: module.spec.slug }));
}

// 未知 slug 在路由层直接命中静态 404；若放开，Next 16 会用客户端错误壳渲染 notFound()。
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const module = getEffectModule(slug);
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
  const module = getEffectModule(slug);
  if (!module) notFound();

  // Read the exact package-relative path declared by the spec. The helper
  // rejects absolute paths and any path escaping `components/`.
  const sourceCode = await readEffectSource(module.spec.sourcePath);

  return (
    <>
      {module.spec.status === "live" && <PageSeo page={effectPage(module.spec)} />}
      <EffectView
        slug={slug}
        sourceCode={sourceCode}
        dependencies={sourceDependencies(module.spec)}
        guide={module.spec.status === "live" ? effectGuide(slug) : null}
      />
    </>
  );
}
