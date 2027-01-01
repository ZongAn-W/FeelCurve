import type { EffectSpec } from "@/content/effects/types";
import manifest from "@/content/effects/source-dependencies.json";

export type SourceDependencies = {
  packageInfo?: import("../../api/src/catalog/archive").PackageInfo;
  direct: string[];
  indirect: string[];
  packages: string[];
  alias: boolean;
  localeType: boolean;
  theme: boolean;
  stageLight: boolean;
};

const byPath: Record<string, SourceDependencies> = manifest;

export function sourceDependencies(spec: EffectSpec): SourceDependencies {
  const dependencies = byPath[spec.sourcePath];
  if (!dependencies) throw new Error(`Missing source manifest for ${spec.slug}`);
  return dependencies;
}
