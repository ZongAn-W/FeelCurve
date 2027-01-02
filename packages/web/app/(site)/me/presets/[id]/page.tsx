import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { AssetsStateView } from "@/components/assets/AssetsStateView";
import { PresetUnavailablePanel } from "@/components/assets/PresetUnavailablePanel";
import { PrivatePresetWorkbench } from "@/components/assets/PrivatePresetWorkbench";
import { API_ORIGIN } from "@/lib/auth";
import type { PresetWork } from "@/lib/assets";
import {
  catalogSnapshot,
  getArtifact,
  serverModules,
} from "@/lib/catalog-server";
import { effectGuide } from "@/lib/effect-guide";
import { readEffectSource } from "@/lib/effect-source";
import { sourceDependencies } from "@/lib/source-dependencies";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "个人预设 · Private preset · FeelCurve",
  description: "编辑你自己的私人预设。Edit your private preset.",
  robots: { index: false, follow: false, nocache: true },
};

export default async function PrivatePresetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const cookieStore = await cookies();
  const response = await fetch(
    `${API_ORIGIN}/api/me/presets/${encodeURIComponent(id)}`,
    {
      headers: { cookie: cookieStore.toString() },
      cache: "no-store",
    },
  ).catch(() => null);

  if (!response || response.status === 401) {
    return <AssetsStateView kind="login" nextPath={`/me/presets/${id}`} />;
  }
  if (response.status === 403) {
    return <AssetsStateView kind="disabled" />;
  }
  if (!response.ok) {
    return <AssetsStateView kind="unavailable" />;
  }
  const preset = (await response.json()) as PresetWork;
  const slug = preset.currentVersion.setting.target.slug;
  const modules = await serverModules();
  const module = modules.find((entry) => entry.spec.slug === slug);
  if (!module) {
    return <PresetUnavailablePanel preset={preset} />;
  }

  const snapshot = await catalogSnapshot();
  const content = snapshot.initialized
    ? snapshot.items.find((entry) => entry.slug === slug)?.content ?? null
    : null;
  const item = snapshot.initialized
    ? snapshot.items.find((entry) => entry.slug === slug)
    : undefined;
  const packageId =
    item?.codeSource === "user"
      ? item.content?.packageId ?? module.spec.catalog?.packageId
      : undefined;
  const artifact = packageId ? await getArtifact(slug, packageId) : null;
  const spec = module.spec;
  const sourceCode = artifact
    ? artifact.source
    : await readEffectSource(spec.sourcePath);
  const dependencies = artifact
    ? {
        packageInfo: artifact.info,
        direct: [],
        indirect: [],
        packages: [
          ...(artifact.info.runtime === "dom" ? [] : ["react"]),
          ...Object.keys(artifact.info.imports ?? {}),
        ],
        alias: false,
        localeType: false,
        theme: false,
        stageLight: false,
      }
    : sourceDependencies(spec);

  return (
    <PrivatePresetWorkbench
      initialPreset={preset}
      effect={{
        content,
        runtime: item,
        sourceCode,
        dependencies,
        license: artifact?.license,
        guide: spec.status === "live" ? effectGuide(slug, modules) : null,
      }}
    />
  );
}
