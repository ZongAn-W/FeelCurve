"use client";

import Link from "next/link";
import { CopyCount } from "@/components/ui/CopyCount";
import type { CSSProperties } from "react";
import { useTheme } from "@/components/providers/Providers";
import {
  cardPresetHref,
  cardPreviewParams,
  type EffectModule,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";
import {
  usePreviewPlayback,
  type PlayedPreviewSet,
} from "@/lib/use-preview-playback";
import styles from "./EffectLibrary.module.css";

// These previews use fixed light foregrounds over transparent controls.
const darkPreviews = new Set(["submit-button", "jelly-toggle", "hold-to-delete"]);

export type EffectCardCopy = {
  open: string;
  replay: string;
};

export function EffectCard({
  module,
  locale,
  content,
  playedRef,
  count,
}: {
  count?: number;
  module: EffectModule;
  locale: Locale;
  content: EffectCardCopy;
  playedRef: PlayedPreviewSet;
}) {
  const { spec, Demo } = module;
  const { theme } = useTheme();
  const href = cardPresetHref(`/effects/${spec.slug}`, spec);
  const { ref, preview, replay, canReplay } = usePreviewPlayback({
    slug: spec.slug,
    playedRef,
  });

  return (
    <article
      ref={ref}
      data-effect-card={spec.slug}
      aria-labelledby={`effect-card-${spec.slug}`}
      className={styles.card}
    >
      <div
        className={`${styles.preview} demoStage libraryCard`}
        data-stage={spec.slug}
        data-stage-theme={darkPreviews.has(spec.slug) ? "dark" : theme}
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
            params={cardPreviewParams(spec)}
            locale={locale}
            compact
            preview={preview}
          />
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
          <Link href={href} data-effect-link={spec.slug}>
            {spec.name[locale]}
          </Link>
        </h3>
        <CopyCount count={count} locale={locale} compact />
        <Link href={href} className={styles.tuneLink}>
          {content.open}
        </Link>
      </div>
    </article>
  );
}
