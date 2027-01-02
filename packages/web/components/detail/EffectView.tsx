"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { useAuth } from "@/components/providers/AuthProvider";
import { useAssetsFeature } from "@/components/assets/AssetsFeatureProvider";
import { AddToCollectionDialog } from "@/components/assets/AddToCollectionDialog";
import { DeleteWorkDialog } from "@/components/assets/DeleteWorkDialog";
import { PresetSpecNotice } from "@/components/assets/PresetSpecNotice";
import { SavePresetDialog, type PresetDraftMeta } from "@/components/assets/SavePresetDialog";
import { VersionHistoryDialog } from "@/components/assets/VersionHistoryDialog";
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
import {
  createPreset,
  newAssetSubmissionKey,
  type AssetSpecInfo,
  type MutationResult,
  type PresetSetting,
  type PresetVersionSnapshot,
  type PresetWork,
} from "@/lib/assets";
import {
  assessPresetRestore,
  savePendingAssetAction,
  takePendingAssetAction,
} from "@/lib/asset-restore";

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
  restore?: {
    preset: PresetWork;
    refresh: () => Promise<PresetWork | null>;
    onCopyCreated: (id: string) => void;
    onDeleted: () => void;
  };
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
  restore,
}: Omit<EffectViewProps, "slug"> & { module: EffectModule }) {
  const { spec, Demo } = module;
  const { locale, t } = useLocale();
  const router = useRouter();
  const { user, loading: authLoading, refresh: refreshAuth } = useAuth();
  const { enabled: assetsEnabled } = useAssetsFeature();
  const restorePreset = restore?.preset ?? null;
  const currentTarget = restorePreset?.currentTarget ?? null;
  const currentSpecInfo = useMemo<AssetSpecInfo | null>(() => {
    if (!currentTarget?.available || !currentTarget.specRef || !currentTarget.params) {
      return null;
    }
    return {
      slug: currentTarget.slug,
      specRef: currentTarget.specRef,
      runtimeRef: currentTarget.runtimeRef ?? "",
      params: currentTarget.params,
    };
  }, [currentTarget]);
  const [workingSourceSetting, setWorkingSourceSetting] = useState<PresetSetting | null>(
    () => restorePreset?.currentVersion.setting ?? null,
  );
  const health = useMemo(
    () =>
      workingSourceSetting
        ? assessPresetRestore(
            workingSourceSetting,
            currentSpecInfo,
            currentTarget?.runtimeRef,
          )
        : null,
    [workingSourceSetting, currentSpecInfo, currentTarget?.runtimeRef],
  );
  const [repairConfirmed, setRepairConfirmed] = useState(
    () => !health?.needsRepair,
  );
  const [params, setParams] = useState<Params>(() =>
    health?.available ? health.params : restorePreset ? ({ ...restorePreset.currentVersion.setting.params } as Params) : defaultParams(spec),
  );
  const {
    params: demoParams,
    hold: holdDemo,
    beginDrag,
    endDrag,
    commit: commitDemoParams,
  } = useMergedPreviewParams(spec.slug, params);
  const [stack, setStack] = useState<PromptStack>(
    restorePreset?.currentVersion.setting.stack ?? "react",
  );
  const [variant, setVariant] = useState<Variant>(
    restorePreset?.currentVersion.setting.variant ?? "full",
  );
  const [promptLang, setPromptLang] = useState<PromptLang>(
    restorePreset?.currentVersion.setting.promptLang ?? locale,
  );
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
  const explicitPromptLangRef = useRef(Boolean(restore));
  const previewRef = useRef<HTMLDivElement>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [draftMeta, setDraftMeta] = useState<PresetDraftMeta>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [copying, setCopying] = useState(false);
  const copyKeyRef = useRef<{ fingerprint: string; key: string } | null>(null);
  const pendingHandledRef = useRef(false);

  useEffect(() => {
    completeSharedPreview(spec.slug, previewRef.current, "forward");
  }, [spec.slug]);

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    if (restore) {
      setReady(true);
      return;
    }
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
  }, [restore, spec, locale, commitDemoParams]);

  useEffect(() => {
    if (!ready || explicitPromptLangRef.current) return;
    setPromptLang(locale);
  }, [locale, ready]);

  useEffect(() => {
    if (restore || !ready || !interactedRef.current) return;
    const next = buildEffectPath(window.location.href, spec, {
      params,
      stack,
      variant,
      promptLang,
    });
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) window.history.replaceState(null, "", next);
  }, [restore, params, promptLang, ready, spec, stack, variant]);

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

  useEffect(() => {
    if (
      restore ||
      !assetsEnabled ||
      authLoading ||
      !user ||
      !ready ||
      pendingHandledRef.current
    ) {
      return;
    }
    const pending = takePendingAssetAction(spec.slug);
    if (!pending) return;
    pendingHandledRef.current = true;
    const nextParams = normalizeParams(spec, pending.params);
    interactedRef.current = true;
    explicitPromptLangRef.current = true;
    setParams(nextParams);
    commitDemoParams(nextParams);
    setStack(pending.stack);
    setVariant(pending.variant);
    setPromptLang(pending.promptLang);
    setDraftMeta({
      title: pending.title,
      description: pending.description,
      tags: pending.tags,
    });
    if (pending.intent === "save") setSaveOpen(true);
    else setAddOpen(true);
  }, [
    restore,
    assetsEnabled,
    authLoading,
    user,
    ready,
    spec,
    commitDemoParams,
  ]);

  function leaveForLogin(
    intent: "save" | "add",
    meta: PresetDraftMeta = {},
  ) {
    if (restore) {
      window.location.assign(
        `/login?next=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }
    savePendingAssetAction({
      intent,
      slug: spec.slug,
      params,
      stack,
      variant,
      promptLang,
      title: meta.title,
      description: meta.description,
      tags: meta.tags,
    });
    const nextPath = `${window.location.pathname}${window.location.search}`;
    router.push(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  function handleOpenSave() {
    if (!assetsEnabled) return;
    if (!user) {
      leaveForLogin("save");
      return;
    }
    if (restore) {
      setDraftMeta({
        title: draftMeta.title ?? restorePreset?.currentVersion.title,
        description:
          draftMeta.description ?? restorePreset?.currentVersion.description,
        tags: draftMeta.tags ?? restorePreset?.currentVersion.tags,
      });
    } else {
      setDraftMeta({});
    }
    setSaveOpen(true);
  }

  function handleOpenAdd() {
    if (!assetsEnabled) return;
    if (!user) {
      leaveForLogin("add");
      return;
    }
    setAddOpen(true);
  }

  function handleSavedCreate(result: MutationResult) {
    void result;
    setSaveOpen(false);
    setDraftMeta({});
    setNotice(t.assets.savedNotice);
  }

  async function handleVersionSaved(result: MutationResult) {
    void result;
    setSaveOpen(false);
    setRepairConfirmed(true);
    setDraftMeta({});
    setNotice(t.assets.versionSavedNotice);
    if (restore) {
      if (currentSpecInfo) {
        setWorkingSourceSetting({
          target: {
            kind: "catalog",
            slug: spec.slug,
            specRef: currentSpecInfo.specRef,
            runtimeRef: currentSpecInfo.runtimeRef,
          },
          params: normalizeParams(spec, params),
          stack,
          variant,
          promptLang,
        });
      }
      try {
        const next = await restore.refresh();
        if (next) setWorkingSourceSetting(next.currentVersion.setting);
      } catch {
        // The saved version is already confirmed locally; a later refresh can retry.
      }
    }
  }

  async function handlePresetConflict() {
    setSaveOpen(false);
    if (!restore) return;
    try {
      await restore.refresh();
    } catch {
      // The dialog still shows the server's current revision after reload.
    }
    setVersionsOpen(true);
  }

  async function handleRestored(
    result: MutationResult,
    version: PresetVersionSnapshot,
  ) {
    void result;
    const nextParams = normalizeParams(spec, version.setting.params as Params);
    setParams(nextParams);
    commitDemoParams(nextParams);
    setStack(version.setting.stack);
    setVariant(version.setting.variant);
    setPromptLang(version.setting.promptLang);
    explicitPromptLangRef.current = true;
    setRepairConfirmed(true);
    setWorkingSourceSetting(version.setting);
    setVersionsOpen(false);
    setNotice(t.assets.restoreDone);
    if (restore) {
      try {
        const next = await restore.refresh();
        if (next) setWorkingSourceSetting(next.currentVersion.setting);
      } catch {
        // Keep the restored local state; the version exists on the server.
      }
    }
  }

  function handleLoadVersion(version: PresetVersionSnapshot) {
    const nextHealth = assessPresetRestore(
      version.setting,
      currentSpecInfo,
      currentTarget?.runtimeRef,
    );
    const nextParams = nextHealth.available
      ? nextHealth.params
      : normalizeParams(spec, version.setting.params as Params);
    setWorkingSourceSetting(version.setting);
    setRepairConfirmed(!nextHealth.needsRepair);
    setParams(nextParams);
    commitDemoParams(nextParams);
    setStack(version.setting.stack);
    setVariant(version.setting.variant);
    setPromptLang(version.setting.promptLang);
    explicitPromptLangRef.current = true;
    setDraftMeta({
      title: version.title,
      description: version.description,
      tags: version.tags,
    });
    setVersionsOpen(false);
    setNotice(
      nextHealth.needsRepair
        ? t.assets.restoreNeedsRepair
        : t.assets.specChanged,
    );
  }

  function handleConfirmRepair() {
    const nextParams = normalizeParams(spec, params);
    setParams(nextParams);
    commitDemoParams(nextParams);
    setRepairConfirmed(true);
    setDraftMeta((current) => ({
      title:
        current.title ??
        restorePreset?.currentVersion.title,
      description:
        current.description ??
        restorePreset?.currentVersion.description,
      tags: current.tags ?? restorePreset?.currentVersion.tags,
    }));
    setSaveOpen(true);
  }

  async function handleCopyPreset() {
    if (!restore || !currentSpecInfo || copying) return;
    if (health?.needsRepair && !repairConfirmed) return;
    const baseTitle = restore.preset.title;
    const suffix = locale === "zh" ? " · 副本" : " (copy)";
    const title = `${baseTitle.slice(0, 60 - suffix.length)}${suffix}`;
    const body = {
      title,
      description: restore.preset.description,
      tags: restore.preset.tags,
      target: {
        kind: "catalog" as const,
        slug: spec.slug,
        specRef: currentSpecInfo.specRef,
      },
      params: normalizeParams(spec, params),
      stack,
      variant,
      promptLang,
    };
    const fingerprint = JSON.stringify(body);
    if (!copyKeyRef.current || copyKeyRef.current.fingerprint !== fingerprint) {
      copyKeyRef.current = { fingerprint, key: newAssetSubmissionKey() };
    }
    setCopying(true);
    try {
      const result = await createPreset(body, copyKeyRef.current.key);
      restore.onCopyCreated(result.id);
    } catch {
      setNotice(t.assets.errorGeneric);
    } finally {
      setCopying(false);
    }
  }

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
    const base = restore
      ? new URL(`/effects/${spec.slug}`, window.location.origin).href
      : window.location.href;
    const shareUrl = buildEffectUrl(base, spec, {
      params,
      stack,
      variant,
      promptLang,
    });
    const localUrl = buildEffectPath(base, spec, {
      params,
      stack,
      variant,
      promptLang,
    });
    if (!restore) window.history.replaceState(null, "", localUrl);
    const ok = await writeTextToClipboard(shareUrl);
    if (ok) recordGrowth("copy_link", { method: "link", slug: spec.slug });
    setShareStatus(ok ? "shared" : "failed");
  }, [params, promptLang, restore, spec, stack, variant]);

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
  const lockedReason =
    restore && health?.needsRepair && !repairConfirmed
      ? t.assets.copyLocked
      : undefined;

  const renderCopyAction = (surface: "effect_desktop" | "effect_mobile") => (
    <CopyButton
      text={prompt}
      label={t.detail.copyPrompt}
      copiedLabel={t.detail.copied}
      failedLabel={t.toast.failed}
      disabled={Boolean(lockedReason)}
      disabledReason={lockedReason}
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
        {restorePreset ? (
          <div className={styles.restoreBar} data-private-preset={restorePreset.id}>
            <div className={styles.restoreMeta}>
              <a href="/me" className={styles.restoreBack}>
                {t.assets.backToSpace}
              </a>
              <span className={styles.privateBadge}>{t.assets.privatePreset}</span>
              <strong className={styles.restoreTitle}>{restorePreset.title}</strong>
              <span className={styles.restoreVersion}>
                {t.assets.versionLabel.replace(
                  "{version}",
                  String(restorePreset.currentVersion.number),
                )}
              </span>
            </div>
            <div className={styles.restoreActions}>
              <button
                type="button"
                className={styles.assetButton}
                onClick={() => setVersionsOpen(true)}
              >
                {t.assets.versionsTitle}
              </button>
              <button
                type="button"
                className={styles.assetButton}
                disabled={copying || Boolean(lockedReason)}
                title={lockedReason}
                onClick={() => void handleCopyPreset()}
              >
                {t.assets.saveCopy}
              </button>
              <button
                type="button"
                className={styles.assetButtonDanger}
                onClick={() => setDeleteOpen(true)}
              >
                {t.assets.delete}
              </button>
            </div>
          </div>
        ) : null}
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
            <div className={styles.titleActions}>
              <ReactionButtons slug={spec.slug} />
              {assetsEnabled && !authLoading ? (
                <div className={styles.assetActions}>
                  {restorePreset ? (
                    <button
                      type="button"
                      className={styles.assetButtonPrimary}
                      data-asset-action="save-version"
                      disabled={Boolean(health?.needsRepair && !repairConfirmed)}
                      title={
                        health?.needsRepair && !repairConfirmed
                          ? t.assets.copyLocked
                          : undefined
                      }
                      onClick={handleOpenSave}
                    >
                      {t.assets.saveVersion}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={styles.assetButtonPrimary}
                        data-asset-action="save-preset"
                        onClick={handleOpenSave}
                      >
                        {t.assets.savePreset}
                      </button>
                      <button
                        type="button"
                        className={styles.assetButton}
                        data-asset-action="add-to-collection"
                        onClick={handleOpenAdd}
                      >
                        {t.assets.addToCollection}
                      </button>
                    </>
                  )}
                </div>
              ) : null}
            </div>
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

        {notice ? (
          <div className={styles.assetNotice} role="status">
            <span>{notice}</span>
            <div className={styles.assetNoticeActions}>
              {notice === t.assets.savedNotice && !restore ? (
                <a href="/me" className={styles.assetNoticeLink}>
                  {t.assets.openSpace}
                </a>
              ) : null}
              <button
                type="button"
                className={styles.assetNoticeClose}
                onClick={() => setNotice(null)}
                aria-label={t.assets.close}
              >
                ×
              </button>
            </div>
          </div>
        ) : null}

        {restorePreset ? (
          <PresetSpecNotice
            spec={spec}
            locale={locale}
            copy={t.assets}
            health={health}
            repairConfirmed={repairConfirmed}
            onConfirmRepair={handleConfirmRepair}
          />
        ) : null}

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
              lockedReason={lockedReason}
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

      {assetsEnabled && !restore ? (
        <SavePresetDialog
          open={saveOpen}
          mode="create"
          spec={spec}
          params={params}
          stack={stack}
          variant={variant}
          promptLang={promptLang}
          initialTitle={draftMeta.title}
          initialDescription={draftMeta.description}
          initialTags={draftMeta.tags}
          onClose={() => setSaveOpen(false)}
          onSaved={handleSavedCreate}
          onRequireLogin={(draft) => leaveForLogin("save", draft)}
        />
      ) : null}

      {assetsEnabled && restorePreset ? (
        <>
          <SavePresetDialog
            open={saveOpen}
            mode="version"
            spec={spec}
            params={params}
            stack={stack}
            variant={variant}
            promptLang={promptLang}
            presetId={restorePreset.id}
            expectedRevision={restorePreset.revision}
            initialTitle={
              draftMeta.title ?? restorePreset.currentVersion.title
            }
            initialDescription={
              draftMeta.description ?? restorePreset.currentVersion.description
            }
            initialTags={draftMeta.tags ?? restorePreset.currentVersion.tags}
            onClose={() => setSaveOpen(false)}
            onSaved={(result) => void handleVersionSaved(result)}
            onConflict={() => void handlePresetConflict()}
            onRequireLogin={(draft) => leaveForLogin("save", draft)}
          />
          <AddToCollectionDialog
            open={addOpen}
            spec={spec}
            params={params}
            stack={stack}
            variant={variant}
            promptLang={promptLang}
            initialTitle={draftMeta.title}
            onClose={() => setAddOpen(false)}
            onSaved={() => {
              setAddOpen(false);
              setNotice(t.assets.savedNotice);
            }}
            onRequireLogin={(title) => leaveForLogin("add", { title })}
          />
          <VersionHistoryDialog
            open={versionsOpen}
            preset={restorePreset}
            spec={spec}
            current={{ params, stack, variant, promptLang }}
            onClose={() => setVersionsOpen(false)}
            onRestored={(result, version) =>
              void handleRestored(result, version)
            }
            onLoadVersion={handleLoadVersion}
            onRefresh={async () => {
              await restore?.refresh();
            }}
          />
          <DeleteWorkDialog
            work={
              deleteOpen
                ? {
                    id: restorePreset.id,
                    kind: "preset",
                    title: restorePreset.title,
                  }
                : null
            }
            onClose={() => setDeleteOpen(false)}
            onDeleted={() => {
              setDeleteOpen(false);
              restore?.onDeleted();
            }}
          />
        </>
      ) : null}

      {assetsEnabled && !restore ? (
        <AddToCollectionDialog
          open={addOpen}
          spec={spec}
          params={params}
          stack={stack}
          variant={variant}
          promptLang={promptLang}
          initialTitle={draftMeta.title}
          onClose={() => setAddOpen(false)}
          onSaved={() => {
            setAddOpen(false);
            setNotice(t.assets.savedNotice);
          }}
          onRequireLogin={(title) => leaveForLogin("add", { title })}
        />
      ) : null}
    </div>
  );
}
