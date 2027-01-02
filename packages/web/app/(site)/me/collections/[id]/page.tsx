import type { Metadata } from "next";
import { CollectionEditor } from "@/components/assets/CollectionEditor";

export const metadata: Metadata = {
  title: "编辑合集 · Edit collection · FeelCurve",
  description: "整理私人合集的条目、顺序和备注。Organize items, order, and notes in a private collection.",
  robots: { index: false, follow: false, nocache: true },
};

export default async function CollectionEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CollectionEditor collectionId={id} />;
}
