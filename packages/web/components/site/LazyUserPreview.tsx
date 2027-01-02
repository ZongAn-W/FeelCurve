"use client";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type { EffectModule } from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";
import { packageBytes, previewFitsBudget, previewSlots } from "@/lib/user-preview";
import { packageAssetUrl } from "@/lib/package-assets";
import styles from "./EffectLibrary.module.css";

type Props = {
  module: EffectModule;
  locale: Locale;
  demoProps: ComponentProps<EffectModule["Demo"]>;
};

export function LazyUserPreview({ module, locale, demoProps }: Props) {
  const { spec, Demo } = module;
  const host = useRef<HTMLDivElement>(null);
  const [wanted, setWanted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const bytes = packageBytes(spec);
  const fits = previewFitsBudget(spec);
  const visible = demoProps.preview?.visible ?? false;
  const active = playing && visible;

  useEffect(() => {
    // A card that has been visited once may stay mounted outside the viewport.
    // Own a slot only while the card is visible, and return it in the same
    // effect that acquired it. The limit therefore applies to the screen rather
    // than to scroll history.
    if (!wanted || !fits || !visible) return;
    let alive = true;
    let dispose: (() => void) | null = null;
    const acquire = () => {
      if (!alive || dispose) return;
      dispose = previewSlots.tryAcquire();
      if (dispose) setPlaying(true);
    };
    acquire();
    const unsubscribe = previewSlots.subscribe(acquire);
    return () => {
      alive = false;
      unsubscribe();
      dispose?.();
      setPlaying(false);
    };
  }, [wanted, fits, visible]);

  useEffect(() => {
    if (!fits || wanted) return;
    const node = host.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setWanted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setWanted(true);
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [fits, wanted]);

  const activate = () => {
    if (!playing && fits) setWanted(true);
  };
  const mb = (bytes / 1_000_000).toFixed(1);
  const sizeLabel = locale === "zh"
    ? `文件大小 ${mb} MB`
    : `File size ${mb} MB`;
  const budgetLabel = locale === "zh"
    ? "超过自动预览的大小上限，打开详情页可查看。"
    : "Above the automatic preview limit. Open the effect to view it.";
  const waitingLabel = locale === "zh" ? "正在等待预览" : "Waiting for a preview slot";

  return (
    <div
      ref={host}
      className={styles.userPreview}
      onPointerEnter={activate}
      onFocus={activate}
      onPointerDown={activate}
    >
      {!active && (
        <div className={styles.userCover} aria-label={sizeLabel}>
          {spec.coverDigest && spec.coverStatus === "ready" ? (
            // These are immutable public image bytes, not generated package code.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={packageAssetUrl(`${spec.coverDigest}.svg`)}
              alt=""
              loading="lazy"
            />
          ) : (
            <span className={styles.coverPlaceholder} aria-hidden="true" />
          )}
          <span className={styles.previewSizeBadge}>{sizeLabel}</span>
          {!fits && <span className={styles.previewBudgetBadge}>{budgetLabel}</span>}
          {fits && wanted && !playing && (
            <span className={styles.previewBudgetBadge}>{waitingLabel}</span>
          )}
        </div>
      )}
      {active && <Demo {...demoProps} />}
    </div>
  );
}
