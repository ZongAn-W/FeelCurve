"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/providers/Providers";
import { CopyButton } from "@/components/ui/CopyButton";
import { liveModules } from "@/content/effects/registry";
import type { EffectModule, NumberParam } from "@/content/effects/types";
import { defaultParams, readNumber } from "@/content/effects/types";
import { recordGrowth } from "@/lib/growth";
import styles from "./HomeHero.module.css";

const FEATURED_MODULE = liveModules[0] as EffectModule | undefined;
const FEATURED = FEATURED_MODULE?.spec.slug ?? "magnetic-button";

/**
 * The original interactive workbench.
 *
 * It is no longer rendered on the public homepage (which plays the recorded
 * demo video instead). It stays reachable at `/?hero-record=1` so that
 * `scripts/record-hero-demo.mjs` can re-record the hero demo from the real
 * component instead of recording a video of the video.
 */
const workbenchCopy = {
  zh: {
    stageBadge: "演示视频 · 参数与提示词同步",
    promptTitle: "提示词预览",
    promptSynced: "参数随滑块更新",
    openFull: "完整工作台 →",
  },
  en: {
    stageBadge: "Demo video · Parameters sync with the prompt",
    promptTitle: "Prompt preview",
    promptSynced: "Updates with sliders",
    openFull: "Full workbench →",
  },
} as const;

export function HeroWorkbench() {
  const { locale, t } = useLocale();
  const content = workbenchCopy[locale];
  const spec = FEATURED_MODULE?.spec;
  const Demo = FEATURED_MODULE?.Demo;

  const baseDefaults = useMemo(
    () => (spec ? { ...defaultParams(spec), ...(spec.previewParams ?? {}) } : {}),
    [spec],
  );

  const pullParam = spec?.params.find(
    (p): p is NumberParam => p.kind === "number" && p.key === "pull",
  );
  const stiffnessParam = spec?.params.find(
    (p): p is NumberParam => p.kind === "number" && p.key === "stiffness",
  );

  const [pull, setPull] = useState<number>(() =>
    readNumber(baseDefaults, "pull", 16),
  );
  const [stiffness, setStiffness] = useState<number>(() =>
    readNumber(baseDefaults, "stiffness", 260),
  );

  const liveParams = useMemo(
    () => ({
      ...baseDefaults,
      pull,
      stiffness,
    }),
    [baseDefaults, pull, stiffness],
  );

  const fullPrompt = useMemo(() => {
    if (!FEATURED_MODULE) return "";
    return FEATURED_MODULE.buildPrompt({
      params: liveParams,
      stack: "react",
      variant: "full",
      lang: locale,
    });
  }, [liveParams, locale]);

  const radiusVal = readNumber(liveParams, "radius", 140);
  const dampingVal = readNumber(liveParams, "damping", 20);
  const pullFill = pullParam
    ? ((pull - pullParam.min) / (pullParam.max - pullParam.min)) * 100
    : 50;
  const stiffFill = stiffnessParam
    ? ((stiffness - stiffnessParam.min) /
        (stiffnessParam.max - stiffnessParam.min)) *
      100
    : 50;

  return (
    <div className={styles.workbenchCard} data-hero-workbench="">
      <div className={styles.stagePane}>
        <div className={styles.paneBar}>
          <span className={styles.stageBadge}>
            <span className={styles.liveDot} aria-hidden />
            {content.stageBadge}
          </span>
          <Link
            href={`/effects/${FEATURED}`}
            className={styles.openLink}
            onClick={() => recordGrowth("cta_click", { target: "open_in_effects", slug: FEATURED })}
          >
            {content.openFull}
          </Link>
        </div>

        <div className={`${styles.stageCanvas} demoStage`}>
          <div className={styles.demoWrap}>
            {spec && Demo ? <Demo params={liveParams} locale={locale} /> : null}
          </div>
        </div>

        <div className={styles.quickSliders}>
          {pullParam && (
            <label className={styles.sliderItem}>
              <span className={styles.sliderHead}>
                <span>{pullParam.label[locale]}</span>
                <strong className="num">
                  {pull}
                  <em>{pullParam.unit}</em>
                </strong>
              </span>
              <input
                type="range"
                min={pullParam.min}
                max={pullParam.max}
                step={pullParam.step}
                value={pull}
                onChange={(e) => setPull(Number(e.target.value))}
                style={{ "--fill": `${pullFill}%` } as CSSProperties}
              />
            </label>
          )}

          {stiffnessParam && (
            <label className={styles.sliderItem}>
              <span className={styles.sliderHead}>
                <span>{stiffnessParam.label[locale]}</span>
                <strong className="num">{stiffness}</strong>
              </span>
              <input
                type="range"
                min={stiffnessParam.min}
                max={stiffnessParam.max}
                step={stiffnessParam.step}
                value={stiffness}
                onChange={(e) => setStiffness(Number(e.target.value))}
                style={{ "--fill": `${stiffFill}%` } as CSSProperties}
              />
            </label>
          )}
        </div>
      </div>

      <div className={styles.promptPane}>
        <div className={styles.paneBar}>
          <span className={styles.promptTitle}>{content.promptTitle}</span>
          <span className={styles.stackTag}>React + Tailwind + Motion</span>
        </div>

        <div className={styles.promptExcerpt}>
          {locale === "zh" ? (
            <>
              <p className={styles.excerptSection}>## 参数</p>
              <p>
                磁场半径：以按钮中心为圆心{" "}
                <span className="prompt-num">{radiusVal}px</span>。
              </p>
              <p>
                最大偏移：
                <code>weight = 2.117 * (1 - (d / {radiusVal})^3)</code>
                ，上限 <span className="prompt-num">{pull}px</span>。
              </p>
              <p>
                弹簧：刚度{" "}
                <span className="prompt-num">{stiffness}</span>、阻尼{" "}
                <span className="prompt-num">{dampingVal}</span>、质量{" "}
                <span className="prompt-num">1</span>，不用 CSS transition 替代。
              </p>
              <p className={styles.excerptSection}>## 文件范围</p>
              <p>
                只新建 <code>components/effects/MagneticButton.tsx</code>
                ，不改全局样式，不装额外依赖。
              </p>
            </>
          ) : (
            <>
              <p className={styles.excerptSection}>## Parameters</p>
              <p>
                Field radius: centered on the button at{" "}
                <span className="prompt-num">{radiusVal}px</span>.
              </p>
              <p>
                Max offset:{" "}
                <code>weight = 2.117 * (1 - (d / {radiusVal})^3)</code>
                , capped at <span className="prompt-num">{pull}px</span>.
              </p>
              <p>
                Spring: stiffness{" "}
                <span className="prompt-num">{stiffness}</span>, damping{" "}
                <span className="prompt-num">{dampingVal}</span>, mass{" "}
                <span className="prompt-num">1</span>. No CSS transitions.
              </p>
              <p className={styles.excerptSection}>## Scope</p>
              <p>
                Create only <code>components/effects/MagneticButton.tsx</code>
                . Leave global CSS and packages untouched.
              </p>
            </>
          )}
        </div>

        <div className={styles.promptFoot}>
          <span className={styles.syncHint}>{content.promptSynced}</span>
          <CopyButton
            text={fullPrompt}
            label={t.detail.copyPrompt}
            copiedLabel={t.detail.copied}
            failedLabel={t.toast.failed}
            analytics={{
              slug: FEATURED,
              surface: "hero",
              stack: "react",
              variant: "full",
              lang: locale,
            }}
          />
        </div>
      </div>
    </div>
  );
}
