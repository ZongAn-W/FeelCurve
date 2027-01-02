import type { Metadata } from "next";
import { API_ORIGIN } from "@/lib/auth";
import type { PublicWork } from "@/lib/community";
import { PublicWorkView } from "@/components/community/PublicWorkView";
import { UnavailableState } from "@/components/community/UnavailableState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "社区预设 · Community preset · FeelCurve",
  description: "试玩作者公开的预设，查看改动并复制提示词。Try a public preset, review its changes, and copy the prompt.",
  robots: { index: false, follow: true },
};

export default async function PublicPresetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const response = await fetch(
    `${API_ORIGIN}/api/works/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  ).catch(() => null);
  if (!response || !response.ok) return <UnavailableState variant="work" />;
  const work = (await response.json()) as PublicWork;
  if (work.kind !== "preset") return <UnavailableState variant="work" />;
  return <PublicWorkView work={work} />;
}
