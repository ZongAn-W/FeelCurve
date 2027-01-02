import { livePromptModules, type PromptModule } from "@/content/effects/prompt-modules";
import { publicInstalledOfficialContent } from "@/content/effects/official-visibility";
import type { PortablePrompt } from "../../api/src/catalog/prompt-data";
import { portablePrompt, portableRows } from "./portable-prompt";
import { componentPrompt } from "@/content/effects/shared/component-prompt";
import { fenceFor } from "@/content/effects/shared/prompt";
import type { EffectSpec, Localized, PromptArgs } from "@/content/effects/types";
import type { EffectGuide } from "@/content/effects/guides";
import type { EffectPreset } from "@/content/effects/presets";
import type { SearchCopy } from "@/content/seo";

export type Content = {
  spec: EffectSpec;
  guide: EffectGuide;
  presets: [EffectPreset, EffectPreset];
  search: string[];
  seo: SearchCopy;
  templates: Record<string, string>;
  packageId: string | null;
  promptData?: PortablePrompt;
  instructions?: { geometry: Localized; behavior: Localized[]; avoid: Localized };
};
export type Snapshot =
  | { initialized: false }
  | {
      initialized: true;
      featured: string[];
      items: SnapshotItem[];
    };
export type SnapshotItem = {
  slug: string;
  content: Content | null;
  previewPackage?: string;
  origin?: "official" | "user";
  codeSource?: "official" | "user";
  runtimeVersion?: string | null;
  jsDigest?: string | null;
  cssDigest?: string | null;
  jsBytes?: number | null;
  cssBytes?: number | null;
  coverDigest?: string | null;
  coverStatus?: "none" | "pending" | "ready" | "failed";
};
const builtin = new Map(livePromptModules.map((m) => [m.spec.slug, m]));
export function moduleFromContent(content: Content, runtime?: SnapshotItem): PromptModule {
  const { spec: raw, templates, packageId, instructions, promptData, ...meta } = content;
  const base = builtin.get(raw.slug);
  const spec: EffectSpec = {
    ...raw,
    extraRows: packageId
      ? promptData
        ? (params, lang) => portableRows(promptData, params, lang)
        : undefined
      : base?.spec.extraRows,
    catalog: { ...meta, packageId },
    codeSource: runtime?.codeSource ?? "official",
    runtimeVersion: runtime?.runtimeVersion ?? undefined,
    jsDigest: runtime?.jsDigest,
    cssDigest: runtime?.cssDigest,
    jsBytes: runtime?.jsBytes,
    cssBytes: runtime?.cssBytes,
    coverDigest: runtime?.coverDigest,
    coverStatus: runtime?.coverStatus,
  };
  const generate =
    promptData
      ? (args: PromptArgs) => portablePrompt(promptData, args)
      : instructions
        ? componentPrompt(spec, instructions)
        : base?.buildPrompt;
  return {
    spec,
    buildPrompt(args: PromptArgs) {
      const { stack, lang, variant, params, existingSource } = args;
      const choice = [stack + "." + variant, stack + ".all", "all." + variant, "all.all"]
        .map((k) => templates[lang + "." + k])
        .find(Boolean);
      let original = generate?.(args) ?? "";
      if (!packageId && base) {
        const edits: [string, string][] = [
          [base.spec.name[lang], spec.name[lang]],
          [base.spec.tagline[lang], spec.tagline[lang]],
          [base.spec.description[lang], spec.description[lang]],
        ];
        const replaceList = (from: string[], to: string[]) =>
          from.forEach((text, i) => edits.push([text, to[i] ?? ""]));
        replaceList(base.spec.checklist[lang], spec.checklist[lang]);
        if (stack !== "auto") {
          const from = base.spec.stacks[stack],
            to = spec.stacks[stack];
          edits.push([from.depsNote[lang], to.depsNote[lang]]);
          replaceList(from.files, to.files);
          replaceList(from.notes[lang], to.notes[lang]);
        }
        // Keep pasted code byte-for-byte intact even if it contains a matching label.
        const updates = edits.filter(([from, to]) => from && from !== to);
        if (updates.length) {
          const update = (part: string) =>
            updates.reduce((text, [from, to]) => text.replaceAll(from, () => to), part);
          original = existingSource
            ? original.split(existingSource).map(update).join(existingSource)
            : update(original);
        }
      }
      if (!choice) return original;
      const target = stack === "auto" ? null : spec.stacks[stack];
      const values: Record<string, string> = {
        original,
        stack,
        variant,
        name: spec.name[lang],
        description: spec.description[lang],
        params: spec.params
          .map((p) => p.key + " = " + params[p.key] + (p.kind === "number" ? p.unit : ""))
          .join("\n"),
        checklist: spec.checklist[lang].map((s, i) => i + 1 + ". " + s).join("\n"),
        files: variant === "retrofit" ? "" : (target?.files.join(", ") ?? ""),
        dependencies: target?.deps.join(", ") ?? "",
      };
      for (const p of spec.params) values["param." + p.key] = String(params[p.key]);
      let result = choice.replace(/\{\{([^{}]+)\}\}/g, (mark, key) => values[key] ?? mark);
      if (!choice.includes("{{original}}")) {
        if (!choice.includes("{{params}}")) result += "\n\n" + values.params;
        if (!choice.includes("{{checklist}}")) result += "\n\n" + values.checklist;
        if (variant === "retrofit") {
          const fence = fenceFor(existingSource ?? "");
          result +=
            "\n\n" +
            (existingSource?.trim()
              ? fence + "\n" + existingSource + "\n" + fence
              : lang === "zh"
                ? "请先向我索取现有组件源码。"
                : "Ask for the existing component source before writing code.");
        }
      }
      return result;
    },
  };
}
const installed = new Map(
  publicInstalledOfficialContent.map((content) => [
    content.spec.slug,
    moduleFromContent(content, { slug: content.spec.slug, content, codeSource: "official" }),
  ]),
);
/** The reviewed official set compiled into this site build. */
export const officialModules: PromptModule[] = [...livePromptModules, ...installed.values()];
export function runtimeModules(snapshot: Snapshot): PromptModule[] {
  if (!snapshot.initialized) return officialModules;
  return snapshot.items.flatMap((item): PromptModule[] => {
    const { slug, content, previewPackage } = item;
    const m = content
      ? moduleFromContent(content, item)
      : (item.codeSource ?? "official") === "official"
        ? builtin.get(slug) ?? installed.get(slug)
        : undefined;
    if (previewPackage && m) {
      return [
        {
          ...m,
          spec: {
            ...m.spec,
            previewPackage,
            codeSource: item.codeSource ?? "official",
            runtimeVersion: item.runtimeVersion ?? undefined,
            jsDigest: item.jsDigest,
            cssDigest: item.cssDigest,
            jsBytes: item.jsBytes,
            cssBytes: item.cssBytes,
            coverDigest: item.coverDigest,
            coverStatus: item.coverStatus,
          },
        },
      ];
    }
    if (!m) return [];
    return [
      {
        ...m,
        spec: {
          ...m.spec,
          codeSource: item.codeSource ?? "official",
          runtimeVersion: item.runtimeVersion ?? undefined,
          jsDigest: item.jsDigest,
          cssDigest: item.cssDigest,
          jsBytes: item.jsBytes,
          cssBytes: item.cssBytes,
          coverDigest: item.coverDigest,
          coverStatus: item.coverStatus,
        },
      },
    ];
  });
}
