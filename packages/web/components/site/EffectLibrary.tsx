"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { liveModules } from "@/content/effects/registry";
import { defaultParams, type EffectModule } from "@/content/effects/types";
import {
  effectGroups,
  filterEffectModules,
  getEffectGroup,
  type EffectGroup,
} from "@/lib/effect-catalog";
import type { Locale } from "@/lib/i18n";
import styles from "./EffectLibrary.module.css";

const copy = {
  zh: {
    description: "可以直接在卡片里试效果，点「调参」进工作台微调。",
    search: "搜索效果",
    placeholder: "搜索名称或关键词…",
    clearSearch: "清空",
    categories: "按类型筛选效果",
    clearFilters: "清除筛选",
    open: "调参",
    emptyTitle: "没有找到匹配的效果",
    emptyDescription: "换个关键词，或清除筛选看看其他效果。",
    upcoming: "更多动效陆续更新中 · 下一批：滚动视差、手势抽屉",
  },
  en: {
    description: "Try any component right in the card, or open Tune to adjust parameters.",
    search: "Search effects",
    placeholder: "Search by name or keyword…",
    clearSearch: "Clear",
    categories: "Filter effects by type",
    clearFilters: "Clear filters",
    open: "Tune",
    emptyTitle: "No matching effects",
    emptyDescription: "Try a different keyword, or clear your filters.",
    upcoming: "More effects coming soon · Next: Scroll Parallax, Gesture Drawer",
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

type CardProps = {
  module: EffectModule;
  locale: Locale;
  content: (typeof copy)[Locale];
};

function EffectCard({ module, locale, content }: CardProps) {
  const { spec, Demo } = module;
  const { theme } = useTheme();
  return (
    <article
      data-effect-card={spec.slug}
      aria-labelledby={`effect-card-${spec.slug}`}
      className={styles.card}
    >
      <div
        className={`${styles.preview} demoStage swissCard`}
        data-stage={spec.slug}
        data-stage-theme={theme}
      >
        <div
          className={styles.demo}
          style={
            {
              "--preview-scale": spec.previewScale ?? 1,
              width: spec.previewWidth ? `${spec.previewWidth}px` : undefined,
            } as CSSProperties
          }
        >
          <Demo
            params={{ ...defaultParams(spec), ...(spec.previewParams ?? {}) }}
            locale={locale}
            compact
          />
        </div>
      </div>

      <div className={styles.cardBody}>
        <h3 id={`effect-card-${spec.slug}`}>
          <Link href={`/effects/${spec.slug}`} data-effect-link={spec.slug}>
            {spec.name[locale]}
          </Link>
        </h3>
        <Link href={`/effects/${spec.slug}`} className={styles.tuneLink}>
          {content.open}
        </Link>
      </div>
    </article>
  );
}

export function EffectLibrary() {
  const { locale, t } = useLocale();
  const content = copy[locale];
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<EffectGroup>("all");
  const searchRef = useRef<HTMLInputElement>(null);
  const modules = filterEffectModules(liveModules, query, group);
  const filtered = query.trim().length > 0 || group !== "all";

  function clearFilters() {
    setQuery("");
    setGroup("all");
    searchRef.current?.focus();
  }

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  return (
    <section
      id="effects"
      className={styles.library}
      aria-labelledby="effects-title"
    >
      <div className={`shell ${styles.inner}`}>
        <div className={styles.headingRow}>
          <div>
            <h2 id="effects-title">{t.effects.label}</h2>
            <p className={styles.description}>{content.description}</p>
          </div>
          <p
            className={styles.resultCount}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {locale === "zh"
              ? `共 ${modules.length} / ${liveModules.length} 个效果`
              : `${modules.length} of ${liveModules.length} effects`}
          </p>
        </div>

        <div
          className={styles.libraryTypes}
          role="list"
          aria-label={locale === "zh" ? "效果库内容类型" : "Effect library types"}
        >
          <span className={`${styles.libraryType} ${styles.libraryTypeActive}`} role="listitem">
            {locale === "zh" ? "微交互" : "Micro-interactions"} <b>{liveModules.length}</b>
          </span>
          <span className={styles.libraryType} role="listitem">
            {locale === "zh" ? "可复制提示词" : "Prompt-ready"} <b>{liveModules.length}</b>
          </span>
          <span className={styles.libraryType} role="listitem">
            {locale === "zh" ? "实时舞台" : "Live demos"} <b>{liveModules.length}</b>
          </span>
          <span className={styles.libraryType} role="listitem">
            {locale === "zh" ? "源码可看" : "Source included"} <b>{liveModules.length}</b>
          </span>
        </div>

        <div className={styles.controls}>
          <div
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
                onClick={() => setGroup(id)}
              >
                <span>{label[locale]}</span>
                <span className={styles.categoryCount}>{groupCounts[id]}</span>
              </button>
            ))}
          </div>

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
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-controls="effect-results"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                className={styles.clearBtn}
              >
                {content.clearSearch}
              </button>
            )}
          </div>
        </div>

        <div id="effect-results" className={styles.results}>
          {modules.length > 0 ? (
            <div className={styles.grid}>
              {modules.map((module) => (
                <EffectCard
                  key={module.spec.slug}
                  module={module}
                  locale={locale}
                  content={content}
                />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <h3>{content.emptyTitle}</h3>
              <p>{content.emptyDescription}</p>
              <button type="button" onClick={clearFilters}>
                {content.clearFilters}
              </button>
            </div>
          )}
        </div>

        <div className={styles.endRow}>
          {filtered && modules.length > 0 ? (
            <button
              type="button"
              onClick={clearFilters}
              className={styles.clearAllBtn}
            >
              {content.clearFilters}
            </button>
          ) : (
            <p className={styles.upcoming}>{content.upcoming}</p>
          )}
        </div>
      </div>
    </section>
  );
}
