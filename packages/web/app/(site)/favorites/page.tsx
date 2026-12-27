import type { Metadata } from "next";
import { FavoritesView } from "@/components/site/FavoritesView";

export const metadata: Metadata = {
  title: "我的收藏 · My favorites · FeelCurve",
  description: "登录后查看收藏的动效。Sign in to revisit the effects you saved.",
  robots: { index: false, follow: false },
};

export default function FavoritesPage() {
  return <FavoritesView />;
}
