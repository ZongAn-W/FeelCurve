"use client";

import { useInView } from "motion/react";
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
}) {
  const { spec, Demo } = module;
  const { theme } = useTheme();
  const href = cardPresetHref(`/effects/${spec.slug}`, spec);
  const onNavigate = searchContext && (() => rememberCatalog(spec.slug, searchContext.filters));
  const previewRef = useRef<HTMLDivElement>(null);
  const { ref, preview, replay, canReplay } = usePreviewPlayback({
    slug: spec.slug,
    playedRef,
  });
  // Keep the card and both links in the initial HTML. Prepare the interactive
  // preview ahead of scrolling and keep its state once the user has seen it.
  const ready = useInView(ref, { initial: !deferDemo, once: true, margin: "800px 0px" });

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
      className={styles.card}
    >
      <div
        ref={previewRef}
        className={`${styles.preview} demoStage libraryCard`}
        data-stage={spec.slug}
        data-effect-preview={spec.slug}
        data-stage-theme={theme}
        data-preview-name={spec.name[locale]}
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
          {(ready || !deferDemo || preview.visible) && (
            <Demo
              params={cardPreviewParams(spec)}
              locale={locale}
              compact
              stageTheme={theme}
              preview={preview}
            />
          )}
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
