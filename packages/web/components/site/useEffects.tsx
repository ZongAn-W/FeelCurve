"use client";
import {
  Component,
  Suspense,
  lazy,
  useMemo,
  type ComponentProps,
  type ComponentType,
  type LazyExoticComponent,
  type ReactNode,
} from "react";
import type { EffectModule } from "@/content/effects/types";
import type { PromptModule } from "@/content/effects/prompt-modules";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { useLocale } from "@/components/providers/Providers";
import { officialLoaders } from "@/content/effects/official-loaders.generated";
import { effectExecution } from "@/lib/effect-runtime";
import { Frame } from "./UploadedDemo";

type Props = ComponentProps<EffectModule["Demo"]>;
const lazyOfficial = new Map<string, LazyExoticComponent<ComponentType<Props>>>();

function getOfficial(slug: string) {
  const existing = lazyOfficial.get(slug);
  if (existing) return existing;
  const load = officialLoaders[slug];
  if (!load) return null;
  // Preview package imports do not exist in the official graph. Only this
  // reviewed map can create a client module, and each slug is its own chunk.
  const component = lazy(async () => {
    const module = await load();
    if (!module?.Demo) throw Error("Official component unavailable");
    return { default: module.Demo as ComponentType<Props> };
  });
  lazyOfficial.set(slug, component);
  return component;
}

class DemoErrorBoundary extends Component<
  { children: ReactNode; label: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.error("Official effect failed", error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="fc-official-placeholder" role="status">
        {this.props.label}
      </div>
    );
  }
}

function DirectOfficial({ slug, ...props }: Props & { slug: string }) {
  const { locale } = useLocale();
  const Demo = getOfficial(slug);
  if (!Demo) return null;
  const label = locale === "zh" ? "动效暂时无法显示。" : "This effect can’t be shown right now.";
  return (
    <div data-official-demo={slug} style={{ display: "contents" }}>
      <DemoErrorBoundary label={label}>
        <Suspense
          fallback={
            <div className="fc-official-placeholder" role="status" aria-label={label}>
              <span aria-hidden="true" />
            </div>
          }
        >
          <Demo {...(props as Props)} />
        </Suspense>
      </DemoErrorBoundary>
    </div>
  );
}

export function withDemo(module: PromptModule, admin = false): EffectModule {
  const { slug, catalog, codeSource, runtimeVersion, jsDigest, cssDigest } = module.spec;
  const id = catalog?.packageId;
  const execution = effectExecution(codeSource, id);
  // Execution is selected by the published code source. A historical packageId
  // on an official entry is metadata and must not create an iframe.
  if (execution === "sandbox" && id) {
    const Uploaded = (props: Props) => (
      <Frame
        {...props}
        slug={slug}
        id={id}
        admin={admin}
        runtimeVersion={runtimeVersion}
        jsDigest={jsDigest}
        cssDigest={cssDigest}
      />
    );
    return { ...module, Demo: Uploaded };
  }
  if (execution === "official") {
    const Direct = (props: Props) => <DirectOfficial {...props} slug={slug} />;
    return { ...module, Demo: Direct };
  }
  return { ...module, Demo: () => null };
}
export function useEffects() {
  const { modules } = useCatalog();
  return useMemo(() => modules.map((m) => withDemo(m)), [modules]);
}
