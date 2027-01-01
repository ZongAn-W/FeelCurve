import { notFound } from "next/navigation";
import { serverModules } from "@/lib/catalog-server";
import { EffectDetailView } from "@/components/admin/views/EffectDetailView";

export default async function AdminEffectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exists = (await serverModules()).some(({ spec }) => spec.slug === slug);
  if (!exists) notFound();
  return <EffectDetailView slug={slug} />;
}
