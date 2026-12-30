"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useLocale } from "@/components/providers/Providers";
import { liveModules } from "@/content/effects/registry";
import {
  effectGroups,
  getCatalogResults,
  getEffectGroup,
  readCatalogParams,
} from "@/lib/effect-catalog";
import { useUsageCounts } from "@/lib/prompt-copies";
import { EffectGrid } from "./EffectGrid";
import { MagneticButton } from "./MagneticLink";
import styles from "./EffectLibrary.module.css";

const copy = {
  zh: {
    description: "可以直接在卡片里试效果，点「调参」进工作台微调。",
    search: "搜索效果",
    placeholder: "搜索名称或关键词…",
    clearSearch: "清空",
    categories: "按类型筛选效果",
    clearFilters: "清除筛选",
    emptyTitle: "没有找到匹配的效果",
    emptyDescription: "换个关键词，或清除筛选看看其他效果。",
    sort: "排序方式",
    recommended: "推荐顺序",
    recent: "最近添加",
    name: "按名称",
    more: "加载更多",
  },
  en: {
    description: "Try any component right in the card, or open Tune to adjust parameters.",
    search: "Search effects",
    placeholder: "Search",
    clearSearch: "Clear",
    categories: "Filter effects by type",
    clearFilters: "Clear filters",
    emptyTitle: "No matching effects",
    emptyDescription: "Try a different keyword, or clear your filters.",
    sort: "Sort by",
    recommended: "Recommended",
    recent: "Recently added",
    name: "Name",
    more: "Load more",
  },
} as const;

const groupCounts = Object.fromEntries(
  effectGroups.map(({ id }) => [
    id,
    id === "all"
      ? liveModules.length
      : liveModules.filter(({ spec }) => getEffectGroup(spec) === id).length,
  ]),
);

const sortOptions = ["recommended", "recent", "uses", "name"] as const;
type Sort = (typeof sortOptions)[number];

function SortPicker({ value, labels, onChange }: {
  value: Sort;
  labels: Record<Sort | "sort", string>;
  onChange: (sort: Sort) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  // Focus stays on the trigger. Browsing options shouldn't reorder the grid.
  const [active, setActive] = useState<Sort | null>(null);
  const open = active !== null;

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setActive(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function choose(option: Sort) {
    setActive(null);
    if (value !== option) onChange(option);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const index = sortOptions.indexOf(active ?? value);
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive(sortOptions[(index + step + sortOptions.length) % sortOptions.length]);
        break;
      }
      case "Home": setActive(sortOptions[0]); break;
      case "End": setActive(sortOptions[sortOptions.length - 1]); break;
      case "Enter":
      case " ":
        if (active) choose(active);
        else setActive(value);
        break;
      case "Escape":
        if (!open) return;
        event.stopPropagation();
        setActive(null);
        break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <div ref={root} className={styles.sortPicker}>
      <button
        type="button"
        className={styles.sort}
        role="combobox"
        value={value}
        aria-label={labels.sort}
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={active ? id + active : undefined}
        onKeyDown={handleKey}
        onBlur={() => setActive(null)}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setActive(open ? null : value);
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M2 4h12M2 8h8M2 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        {labels[value]}
        <svg className={styles.chevron} width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        id={id}
        role="listbox"
        aria-label={labels.sort}
        className={styles.sortMenu}
        hidden={!open}
        onMouseDown={(event) => event.preventDefault()}
      >
        {sortOptions.map((option) => (
          <div
            key={option}
            id={id + option}
            role="option"
            aria-selected={value === option}
            className={styles.sortOption}
            data-active={active === option || undefined}
            onClick={() => choose(option)}
          >
            {labels[option]}
            {value === option && (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="m3 8 3.2 3.2L13 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function EffectLibrary() {
  const { locale, t } = useLocale();
  const content = copy[locale];
  const filters = readCatalogParams(useSearchParams());
  const { query, group, sort, batches } = filters;
  const { counts, mcp } = useUsageCounts();
  const { visible, total } = getCatalogResults(liveModules, filters, locale, counts);
  const searchMethod = query.trim()
    ? "query"
    : group !== "all"
      ? "category"
      : sort !== "recommended"
        ? "sort"
        : undefined;
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  // History updates may lag behind typing. Only sync a restored URL, never a stale keystroke.
  useEffect(() => {
    const input = searchRef.current;
    const currentQuery = new URLSearchParams(window.location.search).get("q") ?? "";
    if (input && query === currentQuery && input.value !== query) input.value = query;
  }, [query]);

  useEffect(() => {
    const row = categoriesRef.current;
    const active = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && active) {
      row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
    }
  }, [group, locale]);

  function update(changes: Partial<Record<"q" | "category" | "sort" | "batches", string>>) {
    const url = new URL(window.location.href);
    if (!changes.batches) {
      url.searchParams.delete("batches");
      const list = listRef.current;
      if (list && list.getBoundingClientRect().top < 0) {
        list.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (changes.sort !== undefined) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }

  function clearFilters() {
    update({ q: "", category: "" });
    searchRef.current?.focus();
  }

  return (
    <section
      id="effects"
      className={styles.library}
      aria-labelledby="effects-title"
    >
      <div className="shell">
        <div className={styles.headingRow}>
          <div>
            <h1 id="effects-title">{t.effects.label}</h1>
            <p className={styles.description}>{content.description}</p>
          </div>
          <p
            className={styles.resultCount}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {locale === "zh"
              ? `已展示 ${visible.length} / ${total} 个效果`
              : `Showing ${visible.length} of ${total} effects`}
          </p>
        </div>

        <div ref={listRef} className={styles.list}>
          <div className={styles.controls}>
            <div
              ref={categoriesRef}
              className={styles.categories}
              role="group"
              aria-label={content.categories}
            >
              {effectGroups.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={group === id}
                  aria-controls="effect-results"
                  onClick={() => update({ category: id === "all" ? "" : id })}
                >
                  <span>{label[locale]}</span>
                  <span className={styles.categoryCount}>{groupCounts[id]}</span>
                </button>
              ))}
            </div>
            <div className={styles.tools}>
              <div className={styles.search} role="search">
                <label htmlFor="effect-search" className="sr-only">
                  {content.search}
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
                  id="effect-search"
                  ref={searchRef}
                  type="search"
                  name="effect-search"
                  autoComplete="off"
                  placeholder={content.placeholder}
                  defaultValue={query}
                  onChange={(event) => update({ q: event.target.value })}
                  aria-controls="effect-results"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      update({ q: "" });
                      searchRef.current?.focus();
                    }}
                    className={styles.clearBtn}
                  >
                    {content.clearSearch}
                  </button>
                )}
              </div>
              <SortPicker
                labels={{ ...content, uses: t.effects.mostUsed }}
                value={sort}
                onChange={(next) => update({ sort: next === "recommended" ? "" : next })}
              />
            </div>
          </div>

          <div id="effect-results" className={styles.results}>
            {total > 0 ? (
              <EffectGrid
                modules={visible}
                counts={counts}
                mcp={mcp}
                searchContext={{ resultCount: visible.length, method: searchMethod }}
              />
            ) : (
              <div className={styles.empty}>
                <h2>{content.emptyTitle}</h2>
                <p>{content.emptyDescription}</p>
                <button type="button" onClick={clearFilters}>
                  {content.clearFilters}
                </button>
              </div>
            )}
          </div>
          {visible.length < total && (
            <div className={styles.endRow}>
              <MagneticButton
                ariaControls="effect-results"
                onClick={() => update({ batches: String(batches + 1) })}
              >
                {content.more}
              </MagneticButton>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
