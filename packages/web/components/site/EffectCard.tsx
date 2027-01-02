"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { CopyCount } from "@/components/ui/CopyCount";
import { useTheme } from "@/components/providers/Providers";
import {
  cardPresetHref,
  cardPreviewParams,
  type EffectModule,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";
import { getDict } from "@/lib/i18n";
import { recordGrowth } from "@/lib/growth";
import {
  beginSharedPreview,
  completeSharedPreview,
  isPlainPrimaryClick,
} from "@/lib/shared-preview-transition";
import type { SearchContext } from "./EffectGrid";
import { rememberCatalog } from "./catalogNavigation";
import {
  usePreviewPlayback,
  type PlayedPreviewSet,
} from "@/lib/use-preview-playback";
import styles from "./EffectLibrary.module.css";
import { LazyUserPreview } from "./LazyUserPreview";

export type EffectCardCopy = {
  open: string;
  replay: string;
};

export function trackResultOpen(slug: string, position: number, context: SearchContext) {
  recordGrowth("search_result_click", {
    slug,
    resultCount: context.resultCount,
    position,
    ...(context.method ? { method: context.method } : {}),
  });
}

export function EffectCard({
  module,
  locale,
  content,
  playedRef,
  count,
  mcp,
  position = 1,
  deferDemo = false,
  searchContext,
  selectable = false,
  selected = false,
  onToggleSelect,
}: {
  count?: number;
  mcp?: number;
  module: EffectModule;
  locale: Locale;
  content: EffectCardCopy;
  playedRef: PlayedPreviewSet;
  position?: number;
  deferDemo?: boolean;
  searchContext?: SearchContext;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
}) {
  const { spec, Demo } = module;
  const userCode = spec.codeSource === "user" && Boolean(spec.catalog?.packageId);
  const { theme } = useTheme();
  const href = cardPresetHref(`/effects/${spec.slug}`, spec);
  const onNavigate = searchContext && (() => rememberCatalog(spec.slug, searchContext.filters));
  const previewRef = useRef<HTMLDivElement>(null);
  const { ref, ready, preview, replay, canReplay } = usePreviewPlayback({
    slug: spec.slug,
    playedRef,
    recycle: Boolean(spec.catalog?.packageId || spec.previewPackage),
    deferDemo,
  });

  useEffect(() => {
    completeSharedPreview(spec.slug, previewRef.current, "back");
  }, [spec.slug]);

  function capturePreview(event: MouseEvent<HTMLAnchorElement>) {
    if (isPlainPrimaryClick(event)) {
      beginSharedPreview(spec.slug, previewRef.current, "forward");
    }
  }

  function trackOpen() {
    if (searchContext) {
      trackResultOpen(spec.slug, position, searchContext);
    } else {
      recordGrowth("cta_click", { target: "effect_card", slug: spec.slug });
    }
  }

  return (
    <article
      ref={ref}
      tabIndex={-1}
      data-effect-card={spec.slug}
      aria-labelledby={`effect-card-${spec.slug}`}
      className={`${styles.card} ${selected ? styles.cardSelected : ""}`}
    >
      <div
        ref={previewRef}
        className={`${styles.preview} demoStage libraryCard`}
        data-stage={spec.slug}
        data-effect-preview={spec.slug}
        data-stage-theme={theme}
        data-preview-name={spec.name[locale]}
      >
        {selectable && onToggleSelect ? (
          <label
            className={styles.selectToggle}
            title={getDict(locale).assets.selectItem.replace(
              "{name}",
              spec.name[locale],
            )}
          >
            <input
              type="checkbox"
              checked={selected}
              onChange={onToggleSelect}
              aria-label={getDict(locale).assets.selectItem.replace(
                "{name}",
                spec.name[locale],
              )}
            />
          </label>
        ) : null}
        <div
          className={styles.demo}
          style={
            {
              "--preview-scale": spec.previewScale ?? 1,
              width: spec.previewWidth ? `${spec.previewWidth}px` : undefined,
            } as CSSProperties
          }
        >
          {userCode ? (
            <LazyUserPreview
              module={module}
              locale={locale}
              demoProps={{
                params: cardPreviewParams(spec),
                locale,
                compact: true,
                stageTheme: theme,
                preview,
              }}
            />
          ) : (ready || !deferDemo || preview.visible) ? (
            <Demo
              params={cardPreviewParams(spec)}
              locale={locale}
              compact
              stageTheme={theme}
              preview={preview}
            />
          ) : null}
        </div>
        {canReplay && (
          <button
            type="button"
            className={styles.replay}
            onClick={replay}
            aria-label={content.replay}
            title={content.replay}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path
                d="M13.2 8a5.2 5.2 0 1 1-1.6-3.7M13.2 2.6v3.2H10"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>

      <div className={styles.cardBody}>
        <h3 id={`effect-card-${spec.slug}`}>
          <Link
            href={href}
            data-effect-link={spec.slug}
            onClick={(event) => { capturePreview(event); trackOpen(); }}
            onNavigate={onNavigate}
          >
            <span>{spec.name[locale]}</span>
          </Link>
        </h3>
        <CopyCount count={count} mcp={mcp} locale={locale} compact />
        <Link
          href={href}
          className={styles.tuneLink}
          onClick={(event) => { capturePreview(event); trackOpen(); }}
          onNavigate={onNavigate}
        >
          {content.open}
        </Link>
      </div>
    </article>
  );
}
