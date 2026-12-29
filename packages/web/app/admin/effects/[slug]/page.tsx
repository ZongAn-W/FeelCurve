import { notFound } from "next/navigation";
import { livePromptModules } from "@/content/effects/prompt-modules";
import { EffectDetailView } from "@/components/admin/views/EffectDetailView";

export default async function AdminEffectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exists = livePromptModules.some(({ spec }) => spec.slug === slug);
  if (!exists) notFound();
  return <EffectDetailView slug={slug} />;
}
