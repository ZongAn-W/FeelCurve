"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { useEffects } from "./useEffects";
import { AuthApiError } from "@/lib/auth";
import {
  effectGroups,
  getEffectGroup,
  type EffectGroup,
} from "@/lib/effect-catalog";
import {
  getSavedResults,
  type SavedReactionList,
  type SavedSort,
} from "@/lib/favorites";
import { fetchMyFavoriteSlugs, fetchMyLikedSlugs } from "@/lib/reactions";
import { EffectGrid } from "./EffectGrid";
import { SiteFooter } from "./SiteFooter";
import { BatchAddDialog } from "@/components/assets/BatchAddDialog";
import styles from "./FavoritesView.module.css";

const TABS: SavedReactionList[] = ["favorites", "likes"];
const SORTS: SavedSort[] = ["recent", "name", "category"];

export function FavoritesView() {
  const liveModules=useEffects();
  const { locale, t } = useLocale();
  const { user, loading: authLoading, refresh } = useAuth();
  const [list, setList] = useState<SavedReactionList>("favorites");
  const [slugs, setSlugs] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<EffectGroup>("all");
  const [sort, setSort] = useState<SavedSort>("recent");
  const [organizing, setOrganizing] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [batchOpen, setBatchOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const copy = t.favorites;
  const assetsCopy = t.assets;

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!user) {
      setSlugs(null);
      setFailed(false);
      return;
    }

    let active = true;
    setSlugs(null);
    setFailed(false);
    const load = list === "favorites" ? fetchMyFavoriteSlugs : fetchMyLikedSlugs;
    load()
      .then((next) => {
        if (active) {
          setSlugs(next);
        }
      })
      .catch(async (caught: unknown) => {
        if (!active) {
          return;
        }
        if (caught instanceof AuthApiError && caught.status === 401) {
          await refresh();
          return;
        }
        if (active) {
          setFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, user, refresh, attempt, list]);

  const modules = useMemo(
    () =>
      (slugs ?? []).flatMap((slug) => {
        const module = liveModules.find(m=>m.spec.slug===slug);
        return module ? [module] : [];
      }),
    [slugs,liveModules],
  );
  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(
      effectGroups.map(({ id }) => [id, 0]),
    ) as Record<EffectGroup, number>;
    counts.all = modules.length;
    for (const module of modules) {
      counts[getEffectGroup(module.spec)] += 1;
    }
    return counts;
  }, [modules]);
  const visibleGroups = effectGroups.filter(
    ({ id }) => id === "all" || categoryCounts[id] > 0,
  );
  const results = useMemo(
    () => getSavedResults(modules, { query, group, sort }, locale),
    [modules, query, group, sort, locale],
  );
  const ready = !authLoading && Boolean(user) && slugs !== null && !failed;
  const hasFilters = query.trim().length > 0 || group !== "all";
  const countTemplate = results.length === 1 ? copy.countOne : copy.count;
  const sortLabels: Record<SavedSort, string> = {
    recent: copy.sortRecent,
    name: copy.sortName,
    category: copy.sortCategory,
  };

  function selectTab(next: SavedReactionList) {
    if (next === list) return;
    setList(next);
    setSlugs(null);
    setFailed(false);
    setQuery("");
    setGroup("all");
    setSort("recent");
    setOrganizing(false);
    setSelected(new Set());
    setNotice(null);
  }

  function toggleSelected(slug: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  function selectAllVisible() {
    setSelected(new Set(results.map((module) => module.spec.slug)));
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = TABS.length - 1;
    if (next === null) return;
    event.preventDefault();
    selectTab(TABS[next]);
    document.getElementById(`saved-tab-${TABS[next]}`)?.focus();
  }

  function clearFilters() {
    setQuery("");
    setGroup("all");
    searchRef.current?.focus();
  }

  const tabLabels: Record<SavedReactionList, string> = {
    favorites: copy.favoritesTab,
    likes: copy.likesTab,
  };
  const emptyTitle =
    list === "favorites" ? copy.emptyTitle : copy.likesEmptyTitle;
  const emptyDescription =
    list === "favorites" ? copy.emptyDescription : copy.likesEmptyDescription;
  const showTabs = !authLoading && Boolean(user);

  return (
    <div className={styles.page}>
      <main className={`shell ${styles.main}`}>
        <header className={styles.head}>
          <div>
            <h1 className={styles.title}>{copy.title}</h1>
            <p className={styles.subtitle}>{copy.subtitle}</p>
          </div>
          {ready ? (
            <div className={styles.headActions}>
              <p className={styles.count} role="status" aria-live="polite">
                {countTemplate.replace("{count}", String(results.length))}
              </p>
              {list === "favorites" && modules.length > 0 ? (
                <button
                  type="button"
                  className={styles.organizeButton}
                  aria-pressed={organizing}
                  onClick={() => {
                    setOrganizing((value) => !value);
                    setSelected(new Set());
                  }}
                >
                  {organizing ? assetsCopy.cancelSelection : assetsCopy.organize}
                </button>
              ) : null}
            </div>
          ) : null}
        </header>

        {notice ? (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        ) : null}

        {showTabs ? (
          <div
            className={styles.tabs}
            role="tablist"
            aria-label={copy.tabsLabel}
          >
            {TABS.map((item, index) => (
              <button
                key={item}
                id={`saved-tab-${item}`}
                type="button"
                role="tab"
                aria-selected={list === item}
                aria-controls="saved-effects-panel"
                tabIndex={list === item ? 0 : -1}
                className={styles.tab}
                onClick={() => selectTab(item)}
                onKeyDown={(event) => handleTabKey(event, index)}
              >
                {tabLabels[item]}
              </button>
            ))}
          </div>
        ) : null}

        <div
          id="saved-effects-panel"
          className={styles.panel}
          role={showTabs ? "tabpanel" : undefined}
          aria-labelledby={showTabs ? `saved-tab-${list}` : undefined}
        >
          {authLoading || (user && slugs === null && !failed) ? (
            <section className={styles.state} aria-busy="true">
              <p className={styles.status} role="status">
                {copy.loading}
              </p>
            </section>
          ) : !user ? (
            <section className={styles.state}>
              <h2>{copy.loginTitle}</h2>
              <p>{copy.loginDescription}</p>
              <Link href="/login?next=%2Ffavorites" className={styles.primary}>
                {copy.login}
              </Link>
            </section>
          ) : failed ? (
            <section className={styles.state}>
              <p role="alert">{copy.error}</p>
              <button
                type="button"
                className={styles.primary}
                onClick={() => setAttempt((value) => value + 1)}
              >
                {copy.retry}
              </button>
            </section>
          ) : modules.length === 0 ? (
            <section className={styles.state}>
              <h2>{emptyTitle}</h2>
              <p>{emptyDescription}</p>
              <Link href="/effects" className={styles.primary}>
                {copy.browse}
              </Link>
            </section>
          ) : (
            <>
              <div className={styles.toolbar}>
                <div
                  className={styles.categories}
                  role="group"
                  aria-label={copy.categories}
                >
                  {visibleGroups.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={group === id}
                      aria-controls="saved-effect-results"
                      onClick={() => setGroup(id)}
                    >
                      <span>{label[locale]}</span>
                      <span className={styles.categoryCount}>
                        {categoryCounts[id]}
                      </span>
                    </button>
                  ))}
                </div>
                <div className={styles.tools}>
                  <div className={styles.search} role="search">
                    <label htmlFor="saved-search" className="sr-only">
                      {copy.search}
                    </label>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden
                      className={styles.searchIcon}
                    >
                      <circle
                        cx="7"
                        cy="7"
                        r="4.6"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path
                        d="m10.6 10.6 3 3"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </svg>
                    <input
                      id="saved-search"
                      ref={searchRef}
                      type="search"
                      name="saved-search"
                      autoComplete="off"
                      value={query}
                      placeholder={copy.searchPlaceholder}
                      aria-controls="saved-effect-results"
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    {query ? (
                      <button
                        type="button"
                        className={styles.clearBtn}
                        onClick={() => {
                          setQuery("");
                          searchRef.current?.focus();
                        }}
                      >
                        {copy.clearSearch}
                      </button>
                    ) : null}
                  </div>
                  <label className={styles.sortPicker}>
                    <span className="sr-only">{copy.sort}</span>
                    <select
                      className={styles.sortSelect}
                      value={sort}
                      aria-label={copy.sort}
                      onChange={(event) =>
                        setSort(event.target.value as SavedSort)
                      }
                    >
                      {SORTS.map((option) => (
                        <option key={option} value={option}>
                          {sortLabels[option]}
                        </option>
                      ))}
                    </select>
                    <svg
                      className={styles.selectIcon}
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="m4 6 4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </label>
                </div>
              </div>

              <div id="saved-effect-results" className={styles.results}>
                {organizing && list === "favorites" ? (
                  <div className={styles.selectionBar} role="group" aria-label={assetsCopy.organize}>
                    <span>{assetsCopy.selectedCount.replace("{count}", String(selected.size))}</span>
                    <div className={styles.selectionActions}>
                      <button type="button" onClick={selectAllVisible}>
                        {assetsCopy.selectAll}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelected(new Set())}
                        disabled={selected.size === 0}
                      >
                        {assetsCopy.clearSelection}
                      </button>
                      <button
                        type="button"
                        className={styles.primary}
                        disabled={selected.size === 0}
                        onClick={() => setBatchOpen(true)}
                      >
                        {assetsCopy.addSelected}
                      </button>
                    </div>
                  </div>
                ) : null}
                {results.length === 0 && hasFilters ? (
                  <section className={styles.state}>
                    <h2>{copy.noMatchTitle}</h2>
                    <p>{copy.noMatchDescription}</p>
                    <button
                      type="button"
                      className={styles.primary}
                      onClick={clearFilters}
                    >
                      {copy.clearFilters}
                    </button>
                  </section>
                ) : (
                  <EffectGrid
                    modules={results}
                    selectable={organizing && list === "favorites"}
                    selectedSlugs={selected}
                    onToggleSelect={toggleSelected}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
      <BatchAddDialog
        open={batchOpen}
        slugs={[...selected]}
        onClose={() => setBatchOpen(false)}
        onAdded={(added, skipped) => {
          setBatchOpen(false);
          setOrganizing(false);
          setSelected(new Set());
          setNotice(
            [
              assetsCopy.batchAdded.replace("{count}", String(added)),
              skipped > 0
                ? assetsCopy.batchSkipped.replace("{count}", String(skipped))
                : "",
            ]
              .filter(Boolean)
              .join(" "),
          );
        }}
      />
    </div>
  );
}
