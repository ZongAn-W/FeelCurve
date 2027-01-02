"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { GuideNotes, RelatedEffects } from "./EffectGuide";
import type { PageGuide } from "@/lib/effect-guide";
import { ParamControls } from "@/components/detail/ParamControls";
import { PromptPanel } from "@/components/detail/PromptPanel";
import { CopyButton } from "@/components/ui/CopyButton";
import { ReactionButtons } from "@/components/detail/ReactionButtons";
import styles from "./EffectView.module.css";
import { WorkbenchDirectory } from "@/components/site/WorkbenchDirectory";
import { prepareLibraryReturn } from "@/components/site/catalogNavigation";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useEffects,withDemo } from "@/components/site/useEffects";
import {moduleFromContent,type Content,type SnapshotItem} from "@/lib/catalog-runtime";
import {
  defaultParams,
  STACKS,
  VARIANTS,
  normalizeParams,
  paramDisplay,
  type EffectModule,
  type Params,
  type PromptLang,
  type SpecRow,
  type PromptStack,
  type Variant,
} from "@/content/effects/types";
import type { SourceDependencies } from "@/lib/source-dependencies";
import { writeTextToClipboard } from "@/lib/clipboard";
import { recordGrowth } from "@/lib/growth";
import {
  beginSharedPreview,
  completeSharedPreview,
} from "@/lib/shared-preview-transition";
import { useMergedPreviewParams } from "@/lib/use-merged-preview-params";
import {
  buildEffectPath,
  buildEffectUrl,
  readEffectPageState,
} from "@/lib/effect-url";

const CATEGORY_LABELS: Record<string, { zh: string; en: string }> = {
  pointer: { zh: "指针交互", en: "Pointer interaction" },
  scroll: { zh: "滚动", en: "Scroll" },
  text: { zh: "文字", en: "Typography" },
  layout: { zh: "布局", en: "Layout" },
};

type EffectViewProps = {
  content?:Content|null;
  slug: string;
  sourceCode: string;
  license?: string;
  dependencies: SourceDependencies;
  guide: PageGuide | null;
};

export function EffectView({ slug, content, runtime, ...source }: EffectViewProps & { runtime?: SnapshotItem }) {
  const listing=useEffects();
  const module = useMemo(
    () => (content ? withDemo(moduleFromContent(content, runtime)) : listing.find((m) => m.spec.slug === slug)),
    [content, listing, runtime, slug],
  );
  if (!module) return null;
  return <EffectWorkbench key={slug} module={module} {...source} />;
}

function WorkbenchLayout({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <div className={styles.layout}>
      <WorkbenchDirectory slug={slug} />
      <main className={styles.main}>{children}</main>
    </div>
  );
}

function EffectWorkbench({
  module,
  sourceCode,
  license,
  guide,
  dependencies,
}: Omit<EffectViewProps, "slug"> & { module: EffectModule }) {
  const { spec, Demo } = module;
  const { locale, t } = useLocale();
  const [params, setParams] = useState<Params>(() => defaultParams(spec));
  const {
    params: demoParams,
    hold: holdDemo,
    beginDrag,
    endDrag,
    commit: commitDemoParams,
  } = useMergedPreviewParams(spec.slug, params);
  const [stack, setStack] = useState<PromptStack>("react");
  const [variant, setVariant] = useState<Variant>("full");
  const [promptLang, setPromptLang] = useState<PromptLang>(locale);
  const [existingSource, setExistingSource] = useState("");
  const [outputTab, setOutputTab] = useState<"prompt" | "source">("prompt");
  const { theme } = useTheme();
  const [stageTheme, setStageTheme] = useState(theme);
  useEffect(() => setStageTheme(theme), [theme]);
  const [ready, setReady] = useState(false);
  const [shareStatus, setShareStatus] = useState<"idle" | "shared" | "failed">(
    "idle",
  );
  const restoredRef = useRef(false);
  const interactedRef = useRef(false);
  const explicitPromptLangRef = useRef(false);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    completeSharedPreview(spec.slug, previewRef.current, "forward");
  }, [spec.slug]);

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    const { state, explicitPromptLang } = readEffectPageState(
      window.location.search,
      spec,
      locale,
    );
    setParams(state.params);
    commitDemoParams(state.params);
    setStack(state.stack);
    setVariant(state.variant);
    setPromptLang(state.promptLang);
    explicitPromptLangRef.current = explicitPromptLang;
    setReady(true);
  }, [spec, locale, commitDemoParams]);

  useEffect(() => {
    if (!ready || explicitPromptLangRef.current) return;
    setPromptLang(locale);
  }, [locale, ready]);

  useEffect(() => {
    if (!ready || !interactedRef.current) return;
    const next = buildEffectPath(window.location.href, spec, {
      params,
      stack,
      variant,
      promptLang,
    });
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) window.history.replaceState(null, "", next);
  }, [params, promptLang, ready, spec, stack, variant]);

  useEffect(() => {
    setShareStatus("idle");
  }, [params, promptLang, stack, variant]);

  useEffect(() => {
    if (shareStatus === "idle") return;
    const timer = window.setTimeout(
      () => setShareStatus("idle"),
      shareStatus === "shared" ? 2200 : 4200,
    );
    return () => window.clearTimeout(timer);
  }, [shareStatus]);

  const updateParams = useCallback(
    (patch: Params) => {
      interactedRef.current = true;
      setParams((prev) => normalizeParams(spec, { ...prev, ...patch }));
    },
    [spec],
  );

  const applyPreset = useCallback((values: Params) => {
    interactedRef.current = true;
    const same = spec.params.every(({ key }) => params[key] === values[key]);
    const next = same ? params : values;
    setParams(next);
    commitDemoParams(next);
  }, [spec, params, commitDemoParams]);

  const updateImmediately = useCallback(
    (patch: Params) => {
      interactedRef.current = true;
      const next = normalizeParams(spec, { ...params, ...patch });
      setParams(next);
      commitDemoParams(next);
    },
    [spec, params, commitDemoParams],
  );

  const handleDemoReplay = useCallback(() => {
    commitDemoParams(params);
  }, [params, commitDemoParams]);

  const handleStackChange = useCallback((next: PromptStack) => {
    interactedRef.current = true;
    setStack(next);
  }, []);

  const handleVariantChange = useCallback((next: Variant) => {
    interactedRef.current = true;
    setVariant(next);
  }, []);

  const handlePromptLangChange = useCallback((next: PromptLang) => {
    interactedRef.current = true;
    explicitPromptLangRef.current = true;
    setPromptLang(next);
  }, []);

  const handleShare = useCallback(async () => {
    interactedRef.current = true;
    const shareUrl = buildEffectUrl(window.location.href, spec, {
      params,
      stack,
      variant,
      promptLang,
    });
    const localUrl = buildEffectPath(window.location.href, spec, {
      params,
      stack,
      variant,
      promptLang,
    });
    window.history.replaceState(null, "", localUrl);
    const ok = await writeTextToClipboard(shareUrl);
    if (ok) recordGrowth("copy_link", { method: "link", slug: spec.slug });
    setShareStatus(ok ? "shared" : "failed");
  }, [params, promptLang, spec, stack, variant]);

  const prompt = useMemo(
    () =>
      module.buildPrompt({
        params,
        stack,
        variant,
        lang: promptLang,
        existingSource,
      }),
    [module, params, stack, variant, promptLang, existingSource],
  );

  const specRows: SpecRow[] = useMemo(() => {
    const paramRows: SpecRow[] = spec.params.map((param) => ({
      label: param.label[locale],
      value:
        param.kind === "boolean"
          ? params[param.key]
            ? locale === "zh"
              ? "开启"
              : "on"
            : locale === "zh"
              ? "关闭"
              : "off"
          : `${paramDisplay(param, params)}${
              param.unit ? ` ${param.unit}` : ""
            }`,
      mono: param.kind === "number" && param.step < 0.01,
    }));
    return [...paramRows, ...(spec.extraRows?.(params, locale) ?? [])];
  }, [spec, params, locale]);

  const categoryLabel =
    CATEGORY_LABELS[spec.category]?.[locale] ?? spec.category.toUpperCase();
  const verified = spec.verified.status === "verified";
  const stackLabel =
    stack === "auto" ? t.detail.autoStack : spec.stacks[stack].label;
  const otherName = spec.name[locale === "zh" ? "en" : "zh"];

  const variantLabels =
    locale === "zh"
      ? { full: "完整版", compact: "精简版", retrofit: "改造版" }
      : { full: "Full", compact: "Compact", retrofit: "Retrofit" };

  const renderCopyAction = (surface: "effect_desktop" | "effect_mobile") => (
    <CopyButton
      text={prompt}
      label={t.detail.copyPrompt}
      copiedLabel={t.detail.copied}
      failedLabel={t.toast.failed}
      className={styles.copyButton}
      analytics={{
        slug: spec.slug,
        surface,
        stack,
        variant,
        lang: promptLang,
      }}
    />
  );

  return (
    <div className={`min-h-screen ${styles.page}`}>
      <WorkbenchLayout slug={spec.slug}>
        <nav
          className={styles.crumbs}
          aria-label={locale === "zh" ? "面包屑" : "Breadcrumb"}
        >
          <Link
            href="/effects"
            scroll={false}
            onClick={() => beginSharedPreview(spec.slug, previewRef.current, "back")}
            onNavigate={prepareLibraryReturn}
          >{t.effects.label}</Link>
          <span aria-hidden>/</span>
          <span>{categoryLabel}</span>
          <span aria-hidden>/</span>
          <span aria-current="page">{spec.name[locale]}</span>
        </nav>

        <header className={styles.topHeader}>
          <div className={styles.titleBlock}>
            <div className={styles.titleLine}>
              <h1>
                <span>{spec.name[locale]}</span>
              </h1>
              <span className={styles.altName}>{otherName}</span>
              <span
                className={`${styles.statusBadge} ${verified ? styles.statusVerified : ""}`}
              >
                {verified ? t.detail.verifiedDone : t.detail.verifiedPending}
              </span>
            </div>
            <p className={styles.tagline}>{spec.tagline[locale]}</p>
            <ReactionButtons slug={spec.slug} />
          </div>

          <div
            className={styles.toolbar}
            aria-label={locale === "zh" ? "提示词配置" : "Prompt configuration"}
          >
            <label className={styles.selectWrap}>
              <span className="sr-only">{t.detail.stack}</span>
              <select
                value={stack}
                onChange={(event) =>
                  handleStackChange(event.target.value as PromptStack)
                }
                aria-label={t.detail.stack}
              >
                <option value="auto">{t.detail.autoStack}</option>
                {STACKS.map((item) => (
                  <option key={item} value={item}>
                    {spec.stacks[item].label}
                  </option>
                ))}
              </select>
            </label>

            <div
              className={styles.segmented}
              role="group"
              aria-label={t.detail.variant}
            >
              {VARIANTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={variant === item}
                  onClick={() => handleVariantChange(item)}
                  title={t.detail.variantHints[item]}
                >
                  {variantLabels[item]}
                </button>
              ))}
            </div>

            <div
              className={styles.segmented}
              role="group"
              aria-label={t.detail.promptLang}
            >
              <button
                type="button"
                aria-pressed={promptLang === "zh"}
                onClick={() => handlePromptLangChange("zh")}
              >
                中
              </button>
              <button
                type="button"
                aria-pressed={promptLang === "en"}
                onClick={() => handlePromptLangChange("en")}
              >
                EN
              </button>
            </div>

            <div className={styles.desktopCopy}>
              {renderCopyAction("effect_desktop")}
            </div>
          </div>
        </header>

        <div className={styles.workbench}>
          <div className={styles.leftCol}>
            <section
              className={styles.previewCard}
              aria-labelledby="preview-title"
              data-effect-preview
            >
              <div className={styles.previewHeader}>
                <div className={styles.previewTitleGroup}>
                  <span className={styles.liveDot} aria-hidden />
                  <h2 id="preview-title">
                    {locale === "zh" ? "实时预览" : "Live preview"}
                  </h2>
                  <span className={styles.categoryTag}>{categoryLabel}</span>
                </div>

                <div
                  className={styles.stageToggle}
                  role="group"
                  aria-label={t.detail.theme}
                >
                  <button
                    type="button"
                    aria-pressed={stageTheme === "dark"}
                    onClick={() => setStageTheme("dark")}
                  >
                    {t.detail.themeDark}
                  </button>
                  <button
                    type="button"
                    aria-pressed={stageTheme === "light"}
                    onClick={() => setStageTheme("light")}
                  >
                    {t.detail.themeLight}
                  </button>
                </div>
              </div>

              <div
                ref={previewRef}
                className={`${styles.stage} demoStage`}
                data-effect-preview={spec.slug}
                data-stage-theme={stageTheme}
              >
                <Demo
                  params={demoParams}
                  stageTheme={stageTheme}
                  locale={locale}
                  hold={holdDemo || !ready}
                  onReplayClick={handleDemoReplay}
                />
              </div>

              <div className={styles.previewFooter}>
                <span>
                  {spec.stageHint ? (
                    spec.stageHint[locale]
                  ) : spec.category === "pointer" ? (
                    <>
                      <span className="pointer-only">
                        {t.detail.stageHints.pointer}
                      </span>
                      <span className="touch-only">
                        {t.detail.stageHintTouch}
                      </span>
                    </>
                  ) : (
                    t.detail.stageHints[spec.category]
                  )}
                </span>
                <span className={styles.reduced}>{t.detail.reduced}</span>
              </div>
            </section>

            <ParamControls
              spec={spec}
              params={params}
              onChange={updateParams}
              onImmediateChange={updateImmediately}
              onDragStart={beginDrag}
              onDragEnd={endDrag}
              onPreset={applyPreset}
              onShare={handleShare}
              shareStatus={shareStatus}
            />
          </div>

          <div id="prompt-output" className={styles.rightCol} tabIndex={-1}>
            <PromptPanel
              module={module}
              state={{ params, stack, variant, promptLang }}
              dependencies={dependencies}
              demoSourceCode={sourceCode}
              prompt={prompt}
              existingSource={existingSource}
              onExistingSourceChange={setExistingSource}
              tab={outputTab}
              onTabChange={setOutputTab}
              analytics={{
                slug: spec.slug,
                surface: "prompt_panel",
                stack,
                variant,
                lang: promptLang,
              }}
            />
          </div>
        </div>

        <section
          className={styles.documentation}
          aria-label={locale === "zh" ? "规格与使用说明" : "Specs and guidance"}
        >
          {license && <details><summary>{locale==="zh"?"许可与源文件":"License and source files"}</summary><pre style={{whiteSpace:"pre-wrap"}}>{license}</pre><button onClick={async()=>{const {downloadPackage}=await import("@/lib/catalog-package");await downloadPackage(spec.slug,spec.catalog!.packageId!)}}>{locale==="zh"?"下载源码包":"Download ZIP"}</button></details>}
          {guide && <GuideNotes guide={guide} spec={spec} stack={stack} variant={variant} />}

          <details className={styles.disclosure}>
            <summary>{t.detail.specTitle}</summary>
            <div className={styles.disclosureBody}>
              <p><strong>{t.detail.example}</strong> · {spec.description[locale]}</p>
              <dl className={styles.specGrid}>
                {specRows.map((row, index) => (
                  <div key={`${row.label}-${index}`}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </details>

          <details className={styles.disclosure}>
            <summary>{t.detail.verify.title}</summary>
            <div className={styles.disclosureBody}>
              <p>{t.detail.verify.note}</p>
              <ol className={styles.checklist}>
                {spec.checklist[locale].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
              <p className={styles.verification}>
                <span>
                  {verified ? t.detail.verifiedDone : t.detail.verifiedPending}
                </span>
                {spec.verified.note?.[locale]}
              </p>
            </div>
          </details>
        </section>

        {guide && <RelatedEffects guide={guide} />}
      </WorkbenchLayout>

      <SiteFooter />

      <div
        className={styles.mobileCopy}
        aria-label={
          locale === "zh" ? "复制当前提示词" : "Copy current prompt"
        }
      >
        <div>
          <span>
            {variantLabels[variant]} ·{" "}
            {promptLang === "zh" ? "中文" : "English"}
          </span>
          <p>{stackLabel}</p>
        </div>
        {renderCopyAction("effect_mobile")}
      </div>
    </div>
  );
}
