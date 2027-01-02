"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { useEffects } from "@/components/site/useEffects";
import { CopyButton } from "@/components/ui/CopyButton";
import type { ParamDef } from "@/content/effects/types";
import {
  CommunityApiError,
  copyPublicWork,
  errorMessageKey,
  fetchMyProfile,
  newSubmissionKey,
  reportPublicWork,
  RESERVED_LICENSE,
  type ChangedParam,
  type PublicCollectionEntry,
  type PublicPresetWork,
  type PublicSetting,
  type PublicWork,
  type SharedWorkView,
} from "@/lib/community";
import { Modal } from "./Modal";
import { formatDate, SourceChain } from "./CommunityBits";
import styles from "./community.module.css";

function formatValue(
  def: ParamDef | undefined,
  value: number | boolean,
  locale: "zh" | "en",
): string {
  if (typeof value === "boolean") {
    if (locale === "zh") return value ? "开启" : "关闭";
    return value ? "On" : "Off";
  }
  if (def && def.kind === "number") {
    return `${value}${def.unit ? ` ${def.unit}` : ""}`;
  }
  return String(value);
}

function useModuleFor(slug: string) {
  const modules = useEffects();
  return useMemo(
    () => modules.find((module) => module.spec.slug === slug) ?? null,
    [modules, slug],
  );
}

export function WorkStage({
  setting,
  title,
  testId,
}: {
  setting: PublicSetting;
  title: string;
  testId?: string;
}) {
  const { locale, t } = useLocale();
  const { theme } = useTheme();
  const module = useModuleFor(setting.target.slug);
  const [stageTheme, setStageTheme] = useState<"light" | "dark">(theme);
  const [replay, setReplay] = useState(0);

  if (!module) {
    return (
      <div className={styles.stageCard}>
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>{t.community.publicUnavailableTitle}</p>
          <p className={styles.emptyLead}>{t.community.publicUnavailableLead}</p>
        </div>
      </div>
    );
  }
  const { Demo } = module;
  return (
    <div className={styles.stageCard} data-public-stage={setting.target.slug} data-testid={testId}>
      <div className={styles.stageTopbar}>
        <span className={styles.stageTitle}>{title}</span>
        <div className={styles.stageTools}>
          <button
            type="button"
            className={styles.smallBtn}
            aria-pressed={stageTheme === "light"}
            onClick={() => setStageTheme("light")}
          >
            {t.community.stageLight}
          </button>
          <button
            type="button"
            className={styles.smallBtn}
            aria-pressed={stageTheme === "dark"}
            onClick={() => setStageTheme("dark")}
          >
            {t.community.stageDark}
          </button>
          <button
            type="button"
            className={styles.smallBtn}
            onClick={() => setReplay((value) => value + 1)}
          >
            {t.community.replay}
          </button>
        </div>
      </div>
      <div
        className={styles.stageViewport}
        data-stage-theme={stageTheme}
        data-public-stage-theme={stageTheme}
      >
        <Demo
          key={`${setting.target.slug}-${stageTheme}-${replay}`}
          params={setting.params}
          locale={locale}
          stageTheme={stageTheme}
          onReplayClick={() => setReplay((value) => value + 1)}
        />
      </div>
      <div className={styles.stageHint}>
        <span>{t.community.stageHint}</span>
        <span>{t.community.reducedMotion}</span>
      </div>
    </div>
  );
}

export function PromptCopyPanel({ setting }: { setting: PublicSetting }) {
  const { locale, t } = useLocale();
  const module = useModuleFor(setting.target.slug);
  const prompt = useMemo(() => {
    if (!module) return "";
    return module.buildPrompt({
      params: setting.params,
      stack: setting.stack,
      variant: setting.variant,
      lang: setting.promptLang,
      existingSource: "",
    });
  }, [module, setting]);
  return (
    <section className={styles.panelCard} data-public-prompt>
      <h2 className={styles.panelHeading}>{t.community.promptTitle}</h2>
      <p className={styles.panelText}>{t.community.promptHint}</p>
      {module ? (
        <div className={styles.promptBox}>
          <pre className={styles.promptScroll} tabIndex={0}>
            {prompt}
          </pre>
          <div className={styles.promptFooter}>
            <span className={`${styles.small} ${styles.muted} ${styles.mono}`}>
              {setting.stack} · {setting.variant} · {setting.promptLang}
            </span>
            <CopyButton
              text={prompt}
              label={t.community.copyPrompt}
              copiedLabel={locale === "zh" ? "已复制" : "Copied"}
              failedLabel={t.community.copyPromptFailed}
              variant="ghost"
            />
          </div>
        </div>
      ) : (
        <p className={styles.panelText}>{t.community.publicUnavailableLead}</p>
      )}
    </section>
  );
}

export function ChangedParams({
  setting,
  changed,
}: {
  setting: PublicSetting;
  changed?: ChangedParam[];
}) {
  const { locale, t } = useLocale();
  const module = useModuleFor(setting.target.slug);
  const rows: ChangedParam[] =
    changed ??
    (module
      ? module.spec.params
          .filter((param) => setting.params[param.key] !== param.default)
          .map((param) => ({
            key: param.key,
            value: setting.params[param.key] ?? param.default,
            defaultValue: param.default,
          }))
      : []);
  return (
    <section className={styles.panelCard} data-public-params>
      <h2 className={styles.panelHeading}>{t.community.paramsTitle}</h2>
      {rows.length === 0 ? (
        <p className={styles.panelText}>{t.community.paramsEmpty}</p>
      ) : (
        <dl className={styles.paramsList}>
          {rows.map((row) => {
            const def = module?.spec.params.find((param) => param.key === row.key);
            return (
              <div key={row.key} className={styles.paramRow}>
                <dt>{def?.label?.[locale] ?? row.key}</dt>
                <dd>
                  <span>{formatValue(def, row.value, locale)}</span>
                  <small>
                    {t.community.paramDefault} {formatValue(def, row.defaultValue, locale)}
                  </small>
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}

function ReportDialog({
  workId,
  versionId,
  onClose,
}: {
  workId: string;
  versionId?: string;
  onClose: () => void;
}) {
  const { locale, t } = useLocale();
  const { user } = useAuth();
  const pathname = usePathname();
  const [category, setCategory] = useState("copyright");
  const [details, setDetails] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);
  const categories = [
    ["copyright", t.community.categoryCopyright],
    ["impersonation", t.community.categoryImpersonation],
    ["spam", t.community.categorySpam],
    ["illegal", t.community.categoryIllegal],
    ["broken", t.community.categoryBroken],
  ] as const;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await reportPublicWork(workId, {
        category,
        details: details.trim(),
        ...(versionId ? { versionId } : {}),
      });
      setReceipt(result.receiptNo);
    } catch (caught) {
      const key = errorMessageKey(caught) as keyof typeof t.community;
      setError(t.community[key] ?? t.community.errorGeneric);
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal title={t.community.reportTitle} onClose={onClose} testId="report">
      <p className={styles.panelText} style={{ marginTop: 0 }}>
        {t.community.reportLead}
      </p>
      {receipt ? (
        <>
          <p className={styles.successText} role="status">
            {t.community.reportSuccess}
          </p>
          <p className={styles.mono} data-report-receipt>
            {t.community.reportReceipt.replace("{receipt}", receipt)}
          </p>
          <div className={styles.inlineActions}>
            <button type="button" className={styles.primaryBtn} onClick={onClose}>
              {t.community.reportClose}
            </button>
          </div>
        </>
      ) : !user ? (
        <>
          <Link
            className={styles.primaryBtn}
            href={`/login?next=${encodeURIComponent(pathname || "/")}`}
          >
            {t.community.reportLogin}
          </Link>
        </>
      ) : (
        <form className={styles.field} onSubmit={submit}>
          <label className={styles.field}>
            <span className={styles.label}>{t.community.reportCategory}</span>
            <select
              className={styles.select}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              data-report-category
            >
              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{t.community.reportDetails}</span>
            <textarea
              className={styles.textarea}
              maxLength={2000}
              rows={4}
              value={details}
              placeholder={t.community.reportDetailsPlaceholder}
              onChange={(event) => setDetails(event.target.value)}
              data-report-details
            />
          </label>
          {error ? (
            <p className={styles.errorText} role="alert">
              {error}
            </p>
          ) : null}
          <div className={styles.inlineActions}>
            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={pending}
              data-report-submit
            >
              {pending ? t.community.reportSubmitting : t.community.reportSubmit}
            </button>
            <button type="button" className={styles.ghostBtn} onClick={onClose}>
              {t.community.reportClose}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function LicensePanel({ work }: { work: PublicWork }) {
  const { t } = useLocale();
  if (work.kind === "collection") {
    if (work.sourceChain.length === 0) return null;
    return (
      <section className={styles.panelCard}>
        <h2 className={styles.panelHeading}>{t.community.sourceLabel}</h2>
        <SourceChain chain={work.sourceChain} />
      </section>
    );
  }
  const allowed = work.kind === "preset" && work.remixAllowed;
  return (
    <section className={styles.panelCard}>
      <h2 className={styles.panelHeading}>{t.community.licenseLabel}</h2>
      <div className={styles.licenseRow}>
        <span className={`${styles.badge} ${allowed ? styles.badgeSuccess : ""}`}>
          {allowed ? t.community.licenseRemix : t.community.licenseReserved}
        </span>
      </div>
      <p className={styles.panelText}>
        {allowed ? t.community.licenseRemixHint : t.community.licenseReservedHint}
      </p>
      {work.sourceChain.length > 0 ? (
        <>
          <h2 className={styles.panelHeading} style={{ marginTop: 18 }}>
            {t.community.sourceLabel}
          </h2>
          {work.source?.available ? (
            <p className={styles.panelText}>
              {work.source.kind === "collection"
                ? t.community.sourceCollection.replace(
                    "{handle}",
                    work.source.handle ?? "",
                  )
                : t.community.sourceFrom
                    .replace("{handle}", work.source.handle ?? "")
                    .replace("{version}", String(work.source.versionNumber ?? 1))}
            </p>
          ) : (
            <p className={styles.panelText}>{t.community.sourceUnavailable}</p>
          )}
          <SourceChain chain={work.sourceChain} />
        </>
      ) : null}
    </section>
  );
}

function EntryList({
  entries,
  activeKey,
  onSelect,
  className,
}: {
  entries: PublicCollectionEntry[];
  activeKey: string;
  onSelect: (key: string) => void;
  className: string;
}) {
  return (
    <ol className={className}>
      {entries.map((entry, index) => (
        <li key={entry.key}>
          <button
            type="button"
            className={styles.entryButton}
            aria-pressed={activeKey === entry.key}
            onClick={() => onSelect(entry.key)}
            data-collection-entry={entry.key}
          >
            <span className={styles.entryNumber}>{String(index + 1).padStart(2, "0")}</span>
            <span>
              <span className={styles.entryTitle}>{entry.title}</span>
              {entry.scene ? <span className={styles.entryScene}>{entry.scene}</span> : null}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function PublicWorkView({ work }: { work: PublicWork }) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [ownHandle, setOwnHandle] = useState<string | null>(null);
  const [copying, setCopying] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const copyKey = useRef<string | null>(null);
  const preset = work.kind === "preset" ? (work as PublicPresetWork) : null;
  const collection = work.kind === "collection" ? work : null;
  const entries = collection?.entries ?? [];
  const [activeKey, setActiveKey] = useState(entries[0]?.key ?? "");
  const activeEntry = entries.find((entry) => entry.key === activeKey) ?? entries[0];
  const isOwner = Boolean(user && ownHandle && ownHandle === work.author.handle);
  const manageHref =
    work.kind === "preset"
      ? `/me/presets/${encodeURIComponent(work.id)}`
      : `/me/collections/${encodeURIComponent(work.id)}`;
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/")}`;
  const copyTitle =
    work.title.slice(0, 60 - (locale === "zh" ? 5 : 7)) +
    (locale === "zh" ? " · 副本" : " (copy)");

  useEffect(() => {
    if (!user) {
      setOwnHandle(null);
      return;
    }
    let active = true;
    fetchMyProfile()
      .then((result) => {
        if (active) setOwnHandle(result.profile?.handle ?? null);
      })
      .catch(() => {
        if (active) setOwnHandle(null);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (entries.length > 0 && !entries.some((entry) => entry.key === activeKey)) {
      setActiveKey(entries[0].key);
    }
  }, [entries, activeKey]);

  useEffect(() => {
    copyKey.current = null;
    setCopyError(null);
  }, [user?.id, work.id]);

  async function handleCopy() {
    if (copying || !user) return;
    setCopying(true);
    setCopyError(null);
    if (!copyKey.current) copyKey.current = newSubmissionKey();
    try {
      const result = await copyPublicWork(work.id, { title: copyTitle }, copyKey.current);
      copyKey.current = null;
      router.push(
        result.kind === "preset"
          ? `/me/presets/${encodeURIComponent(result.id)}`
          : `/me/collections/${encodeURIComponent(result.id)}`,
      );
    } catch (caught) {
      if (!(caught instanceof CommunityApiError) || caught.status >= 500) {
        copyKey.current = null;
      }
      const key = errorMessageKey(caught) as keyof typeof t.community;
      setCopyError(t.community[key] ?? t.community.errorGeneric);
    } finally {
      setCopying(false);
    }
  }

  const canCopy = work.kind === "collection" || work.remixAllowed;
  const copyLabel =
    work.kind === "collection" ? t.community.copyCollection : t.community.saveAsMyPreset;
  const copyBusy =
    work.kind === "collection" ? t.community.copyingCollection : t.community.savingCopy;
  const copyLoginLabel =
    work.kind === "collection"
      ? t.community.copyNeedsLoginCollection
      : t.community.copyNeedsLogin;

  return (
    <main className={styles.page} data-public-work={work.id} data-public-kind={work.kind}>
      <div className={styles.shell}>
        <nav className={styles.crumba} aria-label={locale === "zh" ? "面包屑" : "Breadcrumb"}>
          <Link href="/community">{t.community.nav}</Link>
          <span aria-hidden>/</span>
          <span>{work.kind === "preset" ? t.community.kindPreset : t.community.kindCollection}</span>
        </nav>
        <header className={styles.workHero}>
          <div className={styles.workMeta}>
            <span className={`${styles.badge} ${styles.badgeAccent}`}>
              {work.kind === "preset" ? t.community.kindPreset : t.community.kindCollection}
            </span>
            <span className={styles.badge}>
              {t.community.versionLabel.replace("{version}", String(work.versionNumber))}
            </span>
            {work.kind === "collection" ? (
              <span className={styles.badge}>
                {t.community.itemCount.replace("{count}", String(work.itemCount ?? work.entries.length))}
              </span>
            ) : null}
            {work.kind === "preset" ? (
              <span className={`${styles.badge} ${work.remixAllowed ? styles.badgeSuccess : ""}`}>
                {work.remixAllowed
                  ? t.community.licenseRemix
                  : t.community.licenseReserved}
              </span>
            ) : null}
          </div>
          <h1 className={styles.workTitle}>{work.title}</h1>
          {work.description ? <p className={styles.workDescription}>{work.description}</p> : null}
          <div className={styles.workMeta}>
            <Link href={`/u/${encodeURIComponent(work.author.handle)}`} className={styles.authorLink}>
              {work.author.avatarUrl ? (
                <img
                  src={work.author.avatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className={styles.authorAvatar}
                />
              ) : (
                <span className={styles.authorAvatar} aria-hidden>
                  {work.author.displayName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span>
                {work.author.displayName}
                <span className={styles.muted}> @{work.author.handle}</span>
              </span>
            </Link>
            <span>{t.community.publishedAt.replace("{date}", formatDate(work.publishedAt, locale))}</span>
          </div>
          {work.tags.length > 0 ? (
            <ul className={styles.tagRow}>
              {work.tags.map((tag) => (
                <li key={tag} className={styles.tag}>
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
          <div className={styles.workActions}>
            {authLoading ? (
              <button type="button" className={styles.primaryBtn} disabled>
                {copyLabel}
              </button>
            ) : isOwner ? (
              <Link href={manageHref} className={styles.primaryBtn}>
                {t.community.manageWork}
              </Link>
            ) : canCopy ? (
              user ? (
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => void handleCopy()}
                  disabled={copying}
                  data-copy-public-work
                >
                  {copying ? copyBusy : copyLabel}
                </button>
              ) : (
                <Link href={loginHref} className={styles.primaryBtn} data-copy-login>
                  {copyLoginLabel}
                </Link>
              )
            ) : (
              <button type="button" className={styles.primaryBtn} disabled>
                {t.community.saveAsMyPreset}
              </button>
            )}
            {!isOwner ? (
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={() => setReportOpen(true)}
                data-report-open
              >
                {t.community.report}
              </button>
            ) : null}
            <span className={styles.actionHint}>
              {canCopy
                ? work.kind === "collection"
                  ? t.community.copyCollectionHint
                  : t.community.saveAsMyPresetHint
                : t.community.noRemixDescription}
            </span>
          </div>
          {copyError ? (
            <p className={styles.errorText} role="alert">
              {copyError}
            </p>
          ) : null}
        </header>
        {isOwner ? (
          <div className={styles.ownerBanner}>
            <div>
              <strong>{t.community.ownerTitle}</strong>
              <p className={`${styles.panelText}`} style={{ marginTop: 2 }}>
                {t.community.ownerHint}
              </p>
            </div>
            <Link href={manageHref} className={styles.ghostBtn}>
              {t.community.manageWork}
            </Link>
          </div>
        ) : null}

        {preset ? (
          <div className={styles.workLayout}>
            <WorkStage setting={preset.setting} title={preset.title} />
            <div className={styles.sidePanel}>
              <PromptCopyPanel setting={preset.setting} />
              <ChangedParams setting={preset.setting} changed={preset.changedFromDefaults} />
              <LicensePanel work={preset} />
            </div>
          </div>
        ) : collection ? (
          <div className={styles.collectionLayout}>
            <aside>
              <h2 className={styles.panelHeading}>{t.community.entriesTitle}</h2>
              <p className={styles.panelText} style={{ marginBottom: 14 }}>
                {t.community.itemCount.replace("{count}", String(entries.length))}
              </p>
              {entries.length > 0 ? (
                <>
                  <EntryList
                    entries={entries}
                    activeKey={activeKey}
                    onSelect={setActiveKey}
                    className={styles.entryList}
                  />
                  <EntryList
                    entries={entries}
                    activeKey={activeKey}
                    onSelect={setActiveKey}
                    className={styles.mobileEntries}
                  />
                </>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyLead}>{t.community.entriesEmpty}</p>
                </div>
              )}
            </aside>
            <div className={styles.sidePanel}>
              {activeEntry ? (
                <>
                  <div>
                    <span className={styles.eyebrow}>{t.community.playTitle}</span>
                    <p className={styles.panelText} style={{ marginTop: 6 }}>
                      {activeEntry.scene}
                    </p>
                  </div>
                  <WorkStage setting={activeEntry.setting} title={activeEntry.title} />
                  <PromptCopyPanel setting={activeEntry.setting} />
                  <ChangedParams setting={activeEntry.setting} />
                </>
              ) : null}
              <LicensePanel work={collection} />
            </div>
          </div>
        ) : null}
      </div>
      {reportOpen ? (
        <ReportDialog
          workId={work.id}
          versionId={undefined}
          onClose={() => setReportOpen(false)}
        />
      ) : null}
    </main>
  );
}

export function SharedWorkViewer({ view }: { view: SharedWorkView }) {
  const { locale, t } = useLocale();
  const presetSetting = view.kind === "preset" ? view.setting : undefined;
  const entries = view.kind === "collection" ? view.entries ?? [] : [];
  const [activeKey, setActiveKey] = useState(entries[0]?.key ?? "");
  const activeEntry = entries.find((entry) => entry.key === activeKey) ?? entries[0];
  const expires = formatDate(view.expiresAt, locale);

  return (
    <main className={styles.page} data-shared-work={view.kind}>
      <div className={styles.shell}>
        <header className={styles.workHero} style={{ marginTop: 44 }}>
          <div className={styles.workMeta}>
            <span className={`${styles.badge} ${styles.badgeAccent}`}>
              {t.community.shareBadge}
            </span>
            <span className={styles.badge}>
              {view.kind === "preset" ? t.community.kindPreset : t.community.kindCollection}
            </span>
            <span className={styles.badge}>
              {t.community.versionLabel.replace("{version}", String(view.versionNumber))}
            </span>
          </div>
          <h1 className={styles.workTitle}>{view.title}</h1>
          {view.description ? <p className={styles.workDescription}>{view.description}</p> : null}
          <div className={styles.workMeta}>
            <span>{t.community.shareExpires.replace("{date}", expires)}</span>
            <span>{t.community.shareRecheck}</span>
          </div>
          <div className={styles.ownerBanner}>
            <div>
              <strong>{t.community.shareReadOnly}</strong>
              <p className={styles.panelText} style={{ marginTop: 2 }}>
                {t.community.shareLead}
              </p>
            </div>
          </div>
        </header>

        {view.kind === "preset" && presetSetting ? (
          <div className={styles.workLayout}>
            <WorkStage setting={presetSetting} title={view.title} testId="shared-stage" />
            <div className={styles.sidePanel}>
              <PromptCopyPanel setting={presetSetting} />
              <ChangedParams setting={presetSetting} />
            </div>
          </div>
        ) : view.kind === "collection" ? (
          <div className={styles.collectionLayout}>
            <aside>
              <h2 className={styles.panelHeading}>{t.community.entriesTitle}</h2>
              <p className={styles.panelText} style={{ marginBottom: 14 }}>
                {t.community.itemCount.replace("{count}", String(entries.length))}
              </p>
              {entries.length > 0 ? (
                <>
                  <EntryList
                    entries={entries}
                    activeKey={activeKey}
                    onSelect={setActiveKey}
                    className={styles.entryList}
                  />
                  <EntryList
                    entries={entries}
                    activeKey={activeKey}
                    onSelect={setActiveKey}
                    className={styles.mobileEntries}
                  />
                </>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyLead}>{t.community.entriesEmpty}</p>
                </div>
              )}
            </aside>
            <div className={styles.sidePanel}>
              {activeEntry ? (
                <>
                  <div>
                    <span className={styles.eyebrow}>{t.community.playTitle}</span>
                    {activeEntry.scene ? (
                      <p className={styles.panelText} style={{ marginTop: 6 }}>
                        {activeEntry.scene}
                      </p>
                    ) : null}
                  </div>
                  <WorkStage
                    setting={activeEntry.setting}
                    title={activeEntry.title}
                    testId="shared-stage"
                  />
                  <PromptCopyPanel setting={activeEntry.setting} />
                  <ChangedParams setting={activeEntry.setting} />
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
