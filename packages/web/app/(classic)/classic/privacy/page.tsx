import type { Metadata } from "next";
import { PrivacyView } from "./PrivacyView";

export const metadata: Metadata = {
  title: "隐私说明 · FeelCurve",
  description:
    "FeelCurve 的隐私说明：访问日志、匿名访问统计与错误上报的实际处理情况。",
  robots: { index: false },
  alternates: { canonical: "/classic/privacy" },
};

export default function PrivacyPage() {
  return <PrivacyView />;
}
