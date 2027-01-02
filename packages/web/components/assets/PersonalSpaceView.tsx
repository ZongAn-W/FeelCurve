"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useEffects } from "@/components/site/useEffects";
import {
  AssetApiError,
  fetchWorks,
  type WorkSummary,
} from "@/lib/assets";
import { useAssetsFeature } from "./AssetsFeatureProvider";
import { DeleteWorkDialog } from "./DeleteWorkDialog";
import ui from "./asset-ui.module.css";
import styles from "./assets-view.module.css";
import own from "./PersonalSpaceView.module.css";

type WorkColumns = {
  presets: WorkSummary[] | null;
  collections: WorkSummary[] | null;
  presetCursor: string | null;
  collectionCursor: string | null;
};

export function PersonalSpaceView() {
  const { locale, t } = useLocale();
  const { user, loading: authLoading, refresh: refreshAuth } = useAuth();
  const feature = useAssetsFeature();
  const modules = useEffects();
  const copy = t.assets;
  const [data, setData] = useState<WorkColumns>({
    presets: null,
    collections: null,
    presetCursor: null,
    collectionCursor: null,
  });
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkSummary | null>(null);
  const [loadingMore, setLoadingMore] = useState<"preset" | "collection" | null>(null);

  const load = useCallback(async () => {
    const [presetPage, collectionPage] = await Promise.all([
      fetchWorks("preset", null, 50),
      fetchWorks("collection", null, 50),
    ]);
    setData({
      presets: presetPage.items,
      collections: collectionPage.items,
      presetCursor: presetPage.nextCursor,
      collectionCursor: collectionPage.nextCursor,
    });
  }, []);

  useEffect(() => {
    if (authLoading || feature.loading || !feature.enabled || !user) return;
    let active = true;
    setFailed(false);
    setData({
      presets: null,
      collections: null,
      presetCursor: null,
      collectionCursor: null,
    });
    load()
      .catch(async (caught: unknown) => {
        if (!active) return;
        if (caught instanceof AssetApiError && caught.status === 401) {
          await refreshAuth();
          return;
        }
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [authLoading, feature.loading, feature.enabled, user, refreshAuth, attempt, load]);

  async function loadMore(kind: "preset" | "collection") {
    if (loadingMore) return;
    const cursor = kind === "preset" ? data.presetCursor : data.collectionCursor;
    if (!cursor) return;
    setLoadingMore(kind);
    try {
      const page = await fetchWorks(kind, cursor, 50);
      setData((current) => {
        const key = kind === "preset" ? "presets" : "collections";
        const cursorKey = kind === "preset" ? "presetCursor" : "collectionCursor";
        const existing = current[key] ?? [];
        const ids = new Set(existing.map((item) => item.id));
        return {
          ...current,
          [key]: [...existing, ...page.items.filter((item) => !ids.has(item.id))],
          [cursorKey]: page.nextCursor,
        };
      });
    } catch {
      setNotice(copy.errorNetwork);
    } finally {
      setLoadingMore(null);
    }
  }

  const recent = useMemo(() => {
    const all = [...(data.presets ?? []), ...(data.collections ?? [])];
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);
  }, [data.presets, data.collections]);
  const moduleNames = useMemo(
    () =>
      Object.fromEntries(
        modules.map((module) => [
          module.spec.slug,
          module.spec.name[locale],
        ]),
      ) as Record<string, string>,
    [modules, locale],
  );
  const dateFormatter = new Intl.DateTimeFormat(
    locale === "zh" ? "zh-CN" : "en-US",
    { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" },
  );

  const loading =
    authLoading ||
    feature.loading ||
    (user && feature.enabled && !failed && (data.presets === null || data.collections === null));

  if (feature.loading || authLoading) {
    return (
      <div className={styles.page}>
        <main className={`shell ${styles.main}`} aria-busy="true">
          <div className={styles.loadingGrid}>
            <div className={styles.skeleton} />
            <div className={styles.skeleton} />
            <div className={styles.skeleton} />
          </div>
        </main>
      </div>
    );
  }
  if (!feature.enabled) {
    return (
      <div className={styles.page}>
        <main className={`shell ${styles.main}`}>
          <section className={styles.state}>
            <h1>{copy.featureOffTitle}</h1>
            <p>{copy.featureOffDescription}</p>
            <a href="/" className={ui.secondary}>
              {copy.backHome}
            </a>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }
  if (!user) {
    return (
      <div className={styles.page}>
        <main className={`shell ${styles.main}`}>
          <section className={styles.state}>
            <h1>{copy.loginTitle}</h1>
            <p>{copy.loginDescription}</p>
            <a href="/login?next=%2Fme" className={ui.primary}>
              {copy.login}
            </a>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }

  function renderWorkRow(work: WorkSummary) {
    const isPreset = work.kind === "preset";
    const displayName = isPreset && work.targetSlug
      ? moduleNames[work.targetSlug] ?? work.targetSlug
      : null;
    const href = isPreset
      ? `/me/presets/${encodeURIComponent(work.id)}`
      : `/me/collections/${encodeURIComponent(work.id)}`;
    return (
      <li key={work.id} className={own.workRow}>
        <div className={own.workMain}>
          <div className={own.workTitleLine}>
            <Link href={href} className={own.workTitle}>
              {work.title}
            </Link>
            <span className={ui.pill} data-work-list-visibility={work.visibility}>
              {work.visibility === "public"
                ? t.community.barPublic
                : work.visibility === "unlisted"
                  ? t.community.barUnlisted
                  : t.community.barPrivate}
            </span>
            {work.moderation && work.moderation !== "ok" ? (
              <span className={ui.pill}>
                {work.moderation === "frozen"
                  ? t.community.barModerationFrozen
                  : t.community.barModerationHidden}
              </span>
            ) : null}
            {work.hasUnpublishedChanges ? (
              <span className={ui.pill}>{t.community.barUnpublished}</span>
            ) : null}
            {work.tags.slice(0, 2).map((tag) => (
              <span key={tag} className={ui.pill}>
                {tag}
              </span>
            ))}
          </div>
          <div className={own.workMeta}>
            {displayName ? <span>{displayName}</span> : null}
            <span>
              {copy.versionLabel.replace("{version}", String(work.versionNumber))}
            </span>
            {isPreset ? (
              <span>
                {copy.paramCount.replace("{count}", String(work.paramCount ?? 0))}
              </span>
            ) : (
              <span>
                {copy.itemCount.replace("{count}", String(work.entryCount ?? 0))}
              </span>
            )}
            <time dateTime={work.updatedAt}>
              {dateFormatter.format(new Date(work.updatedAt))}
            </time>
          </div>
        </div>
        <div className={own.workActions}>
          <Link href={href} className={own.openLink}>
            {isPreset ? copy.open : copy.edit}
          </Link>
          <button
            type="button"
            className={own.deleteLink}
            onClick={() => setDeleteTarget(work)}
          >
            {copy.delete}
          </button>
        </div>
      </li>
    );
  }

  function renderSection(
    kind: "preset" | "collection",
    title: string,
    items: WorkSummary[],
    cursor: string | null,
  ) {
    const isPreset = kind === "preset";
    return (
      <section className={own.panel} aria-labelledby={`space-${kind}-title`}>
        <header className={own.panelHead}>
          <div>
            <h2 id={`space-${kind}-title`}>{title}</h2>
            <p>
              {copy.itemCount.replace(
                "{count}",
                `${items.length}${cursor ? "+" : ""}`,
              )}
            </p>
          </div>
        </header>
        {items.length === 0 ? (
          <div className={own.empty}>
            <h3>
              {isPreset
                ? copy.emptyPresetsTitle
                : copy.emptyCollectionsTitle}
            </h3>
            <p>
              {isPreset
                ? copy.emptyPresetsDescription
                : copy.emptyCollectionsDescription}
            </p>
            {!isPreset ? (
              <Link href="/me/collections/new" className={ui.secondary}>
                {copy.newCollection}
              </Link>
            ) : (
              <Link href="/effects" className={ui.secondary}>
                {copy.openLibrary}
              </Link>
            )}
          </div>
        ) : (
          <ul className={own.workList}>{items.map(renderWorkRow)}</ul>
        )}
        {cursor ? (
          <button
            type="button"
            className={own.loadMore}
            disabled={loadingMore !== null}
            onClick={() => void loadMore(kind)}
          >
            {loadingMore === kind ? copy.loading : copy.loadMore}
          </button>
        ) : null}
      </section>
    );
  }

  return (
    <div className={styles.page}>
      <main className={`shell ${styles.main}`}>
        <header className={styles.head}>
          <div>
            <span className={styles.eyebrow}>
              <span className={own.privateDot} aria-hidden />
              {copy.privateOnly}
            </span>
            <h1 className={styles.title}>{copy.title}</h1>
            <p className={styles.subtitle}>{copy.subtitle}</p>
            <p className={own.privateHint}>{copy.noPublicProfile}</p>
          </div>
          <div className={styles.actions}>
            <Link href="/me/collections/new" className={ui.primary}>
              {copy.newCollection}
            </Link>
            {feature.sharing ? (
              <Link href="/me/profile" className={ui.secondary} data-space-profile-link>
                {t.community.profileSettings}
              </Link>
            ) : null}
            <Link href="/effects" className={ui.secondary}>
              {copy.openLibrary}
            </Link>
          </div>
        </header>

        {notice ? (
          <div className={own.notice} role="status">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label={copy.close}
            >
              ×
            </button>
          </div>
        ) : null}

        {failed ? (
          <section className={styles.state}>
            <p role="alert">{copy.error}</p>
            <button
              type="button"
              className={ui.primary}
              onClick={() => setAttempt((value) => value + 1)}
            >
              {copy.retry}
            </button>
          </section>
        ) : loading ? (
          <div className={styles.loadingGrid} aria-busy="true">
            <div className={styles.skeleton} />
            <div className={styles.skeleton} />
            <div className={styles.skeleton} />
          </div>
        ) : (
          <>
            {recent.length > 0 ? (
              <section className={own.recent} aria-labelledby="space-recent-title">
                <div className={own.recentHead}>
                  <h2 id="space-recent-title">{copy.recent}</h2>
                </div>
                <div className={own.recentGrid}>
                  {recent.map((work) => {
                    const href =
                      work.kind === "preset"
                        ? `/me/presets/${encodeURIComponent(work.id)}`
                        : `/me/collections/${encodeURIComponent(work.id)}`;
                    return (
                      <Link key={work.id} href={href} className={own.recentCard}>
                        <span className={own.recentKind}>
                          {work.kind === "preset"
                            ? copy.myPresets
                            : copy.myCollections}
                        </span>
                        <strong>{work.title}</strong>
                        <span className={own.recentMeta}>
                          {work.kind === "preset" && work.targetSlug
                            ? moduleNames[work.targetSlug] ?? work.targetSlug
                            : copy.itemCount.replace(
                                "{count}",
                                String(work.entryCount ?? 0),
                              )}
                          {" · "}
                          {copy.versionLabel.replace(
                            "{version}",
                            String(work.versionNumber),
                          )}
                        </span>
                        <time dateTime={work.updatedAt}>
                          {dateFormatter.format(new Date(work.updatedAt))}
                        </time>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}

            <div className={own.columns}>
              {renderSection(
                "preset",
                copy.myPresets,
                data.presets ?? [],
                data.presetCursor,
              )}
              {renderSection(
                "collection",
                copy.myCollections,
                data.collections ?? [],
                data.collectionCursor,
              )}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
      <DeleteWorkDialog
        work={
          deleteTarget
            ? {
                id: deleteTarget.id,
                kind: deleteTarget.kind,
                title: deleteTarget.title,
              }
            : null
        }
        onClose={() => setDeleteTarget(null)}
        onDeleted={(id) => {
          setData((current) => ({
            ...current,
            presets: current.presets?.filter((item) => item.id !== id) ?? null,
            collections:
              current.collections?.filter((item) => item.id !== id) ?? null,
          }));
          setDeleteTarget(null);
          setNotice(copy.deletedNotice);
        }}
      />
    </div>
  );
}
