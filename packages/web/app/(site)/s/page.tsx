import type { Metadata } from "next";
import { SharedWorkPage } from "@/components/community/SharedWorkPage";

export const metadata: Metadata = {
  title: "仅链接分享 · Private share · FeelCurve",
  description: "查看一条受控的作品分享链接。Open a controlled work share link.",
  robots: { index: false, follow: false, nocache: true, noarchive: true },
  referrer: "no-referrer",
};

export default function SharedWorkRoute() {
  return <SharedWorkPage />;
}
