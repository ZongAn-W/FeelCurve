import type { Metadata } from "next";
import { CommunityListView } from "@/components/community/CommunityListView";

export const metadata: Metadata = {
  title: "社区作品 · Community works · FeelCurve",
  description: "浏览作者主动公开的预设与合集。Browse presets and collections published by their authors.",
  robots: { index: false, follow: true },
};

export default function CommunityPage() {
  return <CommunityListView />;
}
