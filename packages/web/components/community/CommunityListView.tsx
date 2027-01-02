"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import {
  fetchPublicWorks,
  type PublicWorkSummary,
} from "@/lib/community";
import { formatDate } from "./CommunityBits";
import styles from "./community.module.css";

type KindFilter = "all" | "preset" | "collection";

export function CommunityListView() {
  const { locale, t } = useLocale();
  const [kind, setKind] = useState<KindFilter>("all");
  const [items, setItems] = useState<PublicWorkSummary[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setItems([]);
    setCursor(null);
    fetchPublicWorks(kind === "all" ? undefined : kind, null, 18)
      .then((result) => {
        if (!active) return;
        setItems(result.items);
        setCursor(result.nextCursor);
      })
      .catch(() => {
        if (active) setError(t.community.error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kind, attempt, t.community.error]);

  const loadMore = useCallback(async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    setError(null);
    try {
      const result = await fetchPublicWorks(
        kind === "all" ? undefined : kind,
        cursor,
        18,
      );
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id));
        return [...current, ...result.items.filter((item) => !seen.has(item.id))];
      });
      setCursor(result.nextCursor);
    } catch {
      setError(t.community.error);
    } finally {
      setLoadingMore(false);
    }
  }, [cursor, kind, loadingMore, t.community.error]);

  return (
    <main className={styles.page} data-community-list>
      <div className={styles.shell}>
        <header className={styles.listHero}>
          <div>
            <span className={styles.eyebrow}>{t.community.nav}</span>
            <h1 className={styles.listTitle}>{t.community.pageTitle}</h1>
            <p className={styles.listLead}>{t.community.pageLead}</p>
          </div>
        </header>
        <div className={styles.filterRow} role="group" aria-label={t.community.pageTitle}>
          {(
            [
              ["all", t.community.filterAll],
              ["preset", t.community.filterPreset],
              ["collection", t.community.filterCollection],
            ] as Array<[KindFilter, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={styles.filterButton}
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              data-community-filter={value}
            >
              {label}
            </button>
          ))}
        </div>
        {loading ? (
          <div className={styles.workGrid} aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className={styles.skeleton} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>{t.community.empty}</p>
            <p className={styles.emptyLead}>{t.community.emptyHint}</p>
          </div>
        ) : (
          <ul className={styles.workGrid} style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`${item.kind === "preset" ? "/p" : "/c"}/${encodeURIComponent(item.id)}`}
                  className={styles.workCard}
                  data-community-card={item.id}
                >
                  <div className={styles.cardArt} data-kind={item.kind}>
                    <span className={`${styles.badge} ${styles.badgeAccent} ${styles.cardArtKind}`}>
                      {item.kind === "preset" ? t.community.kindPreset : t.community.kindCollection}
                    </span>
                    <span className={styles.cardArtVersion}>
                      v{item.versionNumber}
                    </span>
                    <span className={styles.cardArtMark} aria-hidden>
                      {item.title.trim().slice(0, 1).toUpperCase()}
                    </span>
                  </div>
                  <div className={styles.cardBody}>
                    <h2 className={styles.cardTitle}>{item.title}</h2>
                    {item.description ? (
                      <p className={styles.cardDesc}>{item.description}</p>
                    ) : null}
                    {item.tags.length > 0 ? (
                      <ul className={styles.tagRow}>
                        {item.tags.slice(0, 3).map((tag) => (
                          <li key={tag} className={styles.tag}>
                            {tag}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className={styles.cardFooter}>
                      <span className={`${styles.badge}`}>
                        @{item.author.handle}
                      </span>
                      {item.kind === "collection" ? (
                        <span className={`${styles.badge}`}>
                          {t.community.itemCount.replace(
                            "{count}",
                            String(item.itemCount ?? 0),
                          )}
                        </span>
                      ) : item.kind === "preset" && item.remixAllowed ? (
                        <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                          {t.community.licenseRemix}
                        </span>
                      ) : null}
                      <span className={`${styles.small} ${styles.muted}`}>
                        {formatDate(item.publishedAt, locale)}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {error ? (
          <div className={styles.notice} role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setAttempt((value) => value + 1)}>
              {t.community.retry}
            </button>
          </div>
        ) : null}
        {!loading && cursor ? (
          <div className={styles.centerStateActions} style={{ marginTop: 30 }}>
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => void loadMore()}
              disabled={loadingMore}
              data-community-load-more
            >
              {loadingMore ? t.community.loading : t.community.loadMore}
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
