import type { Metadata } from "next";
import { NotFoundView } from "./NotFoundView";

export const metadata: Metadata = {
  title: "404 · 这个效果不存在 — FeelCurve",
  description: "这个地址没有对应的动效，回首页或继续逛效果库。",
  robots: { index: false, follow: false },
  alternates: null,
};

export default function NotFound() {
  return <NotFoundView />;
}
