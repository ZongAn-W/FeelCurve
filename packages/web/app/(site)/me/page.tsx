import type { Metadata } from "next";
import { PersonalSpaceView } from "@/components/assets/PersonalSpaceView";

export const metadata: Metadata = {
  title: "个人空间 · My space · FeelCurve",
  description: "保存和管理你的私人预设、合集与备注。Keep private presets, collections, and notes.",
  robots: { index: false, follow: false, nocache: true },
};

export default function PersonalSpacePage() {
  return <PersonalSpaceView />;
}
