"use client";
import { useMemo, type ComponentProps } from "react";
import { getEffectModule } from "@/content/effects/registry";
import type { EffectModule } from "@/content/effects/types";
import type { PromptModule } from "@/content/effects/prompt-modules";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { Frame } from "./UploadedDemo";
type Props = ComponentProps<EffectModule["Demo"]>;

export function withDemo(module: PromptModule, admin = false): EffectModule {
  const { slug, catalog } = module.spec;
  const id = catalog?.packageId ?? module.spec.previewPackage;
  const Demo = id
    ? function Uploaded(props: Props) {
        return <Frame {...props} slug={slug} id={id} admin={admin} />;
      }
    : (getEffectModule(slug)?.Demo ?? (() => null));
  return { ...module, Demo };
}
export function useEffects() {
  const { modules } = useCatalog();
  return useMemo(() => modules.map((m) => withDemo(m)), [modules]);
}
