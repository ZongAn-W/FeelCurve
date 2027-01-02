import type { Metadata } from "next";
import { API_ORIGIN } from "@/lib/auth";
import type { PublicWork } from "@/lib/community";
import { PublicWorkView } from "@/components/community/PublicWorkView";
import { UnavailableState } from "@/components/community/UnavailableState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "社区合集 · Community collection · FeelCurve",
  description: "逐项试玩作者公开的合集，或复制到个人空间。Try each item in a public collection or copy it to your space.",
  robots: { index: false, follow: true },
};

export default async function PublicCollectionPage({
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
  if (work.kind !== "collection") return <UnavailableState variant="work" />;
  return <PublicWorkView work={work} />;
}
