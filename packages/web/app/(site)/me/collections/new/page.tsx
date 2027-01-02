import type { Metadata } from "next";
import { CollectionEditor } from "@/components/assets/CollectionEditor";

export const metadata: Metadata = {
  title: "新建合集 · New collection · FeelCurve",
  description: "创建仅自己可见的项目合集。Create a private project collection.",
  robots: { index: false, follow: false, nocache: true },
};

export default function NewCollectionPage() {
  return <CollectionEditor />;
}
