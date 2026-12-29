import { effectGroups, getEffectGroup } from "./effect-catalog";
import { livePromptModules } from "@/content/effects/prompt-modules";

export type AdminEffectMeta = {
  slug: string;
  group: string;
  name: { zh: string; en: string };
  tagline: { zh: string; en: string };
};

export const adminEffects: AdminEffectMeta[] = livePromptModules.map(({ spec }) => ({
  slug: spec.slug,
  group: getEffectGroup(spec),
  name: spec.name,
  tagline: spec.tagline,
}));

export const adminEffectBySlug: Record<string, AdminEffectMeta> = Object.fromEntries(
  adminEffects.map((item) => [item.slug, item]),
);

export const adminGroupOptions = effectGroups
  .filter((item) => item.id !== "all")
  .map((item) => ({ id: item.id, label: item.label }));

export function adminEffectName(slug: string, locale: "zh" | "en"): string {
  const meta = adminEffectBySlug[slug];
  return meta ? meta.name[locale] : slug;
}

export function adminGroupLabel(group: string, locale: "zh" | "en"): string {
  const item = effectGroups.find((entry) => entry.id === group);
  return item ? item.label[locale] : group;
}
