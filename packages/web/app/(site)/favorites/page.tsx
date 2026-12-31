import type { Metadata } from "next";
import { FavoritesView } from "@/components/site/FavoritesView";

export const metadata: Metadata = {
  title: "我的收藏与点赞 · Favorites & likes · FeelCurve",
  description: "登录后查看收藏和点赞的动效。Sign in to revisit the effects you saved and liked.",
  robots: { index: false, follow: false },
};

export default function FavoritesPage() {
  return <FavoritesView />;
}
