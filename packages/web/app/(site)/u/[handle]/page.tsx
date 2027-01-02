import type { Metadata } from "next";
import { API_ORIGIN } from "@/lib/auth";
import type { PublicProfile } from "@/lib/community";
import { ProfileView } from "@/components/community/ProfileView";
import { UnavailableState } from "@/components/community/UnavailableState";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const safe = handle.replace(/[^a-zA-Z0-9_@-]/g, "").slice(0, 24);
  return {
    title: `@${safe} · 创作者主页 · Creator profile · FeelCurve`,
    description: "查看作者的公开资料与公开作品。See an author's public details and published works.",
    robots: { index: false, follow: true },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const response = await fetch(
    `${API_ORIGIN}/api/profiles/${encodeURIComponent(handle)}`,
    { cache: "no-store" },
  ).catch(() => null);
  if (!response || !response.ok) return <UnavailableState variant="profile" />;
  const profile = (await response.json()) as PublicProfile;
  return <ProfileView profile={profile} />;
}
