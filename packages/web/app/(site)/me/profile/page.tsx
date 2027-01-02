import type { Metadata } from "next";
import { ProfileEditor } from "@/components/community/ProfileEditor";

export const metadata: Metadata = {
  title: "主页设置 · Profile settings · FeelCurve",
  description: "开通和编辑公开主页，管理封面、头像与外部链接。Open and edit your public profile, cover, avatar, and links.",
  robots: { index: false, follow: false, nocache: true },
};

export default function ProfileSettingsPage() {
  return <ProfileEditor />;
}
