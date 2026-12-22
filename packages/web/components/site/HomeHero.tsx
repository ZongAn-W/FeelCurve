"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/providers/Providers";
import { CopyButton } from "@/components/ui/CopyButton";
import { liveModules } from "@/content/effects/registry";
import type { EffectModule, NumberParam } from "@/content/effects/types";
import { defaultParams, readNumber } from "@/content/effects/types";
import styles from "./HomeHero.module.css";

const FEATURED_MODULE = liveModules[0] as EffectModule | undefined;
const FEATURED = FEATURED_MODULE?.spec.slug ?? "magnetic-button";

const copy = {
  zh: {
    badge: "开源免费 · 15 个可交互微交互",
    lead: "15 个可直接试玩的微交互组件。拖滑块调好手感，复制提示词就能放进项目里。",
    browse: "浏览效果库",
    try: "打开磁吸按钮",
    liveStage: "实时预览 · 移入指针试试",
    promptTitle: "提示词预览",
    promptSynced: "参数随滑块更新",
    openFull: "完整工作台 →",
    pullLabel: "吸附距离",
    radiusLabel: "磁场半径",
  },
  en: {
    badge: "Open source · 15 micro-interactions",
    lead: "15 interactive motion components you can try right here. Adjust the feel with sliders, copy the prompt, and drop it into your app.",
    browse: "Browse effects",
    try: "Open Magnetic Button",
    liveStage: "Live preview · Move pointer in",
    promptTitle: "Prompt preview",
    promptSynced: "Updates with sliders",
    openFull: "Full workbench →",
    pullLabel: "Max pull",
    radiusLabel: "Field radius",
  },
} as const;

export function HomeHero() {
  const { locale, t } = useLocale();
  const content = copy[locale];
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
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={`shell ${styles.inner}`}>
        <div className={styles.headerGrid}>
          <div className={styles.copyCol}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden />
              <span>{content.badge}</span>
            </div>

            <h1 id="home-title" className={styles.title}>
              <span>{t.hero.title}</span>
              <span className={styles.titleAccent}>{t.hero.titleAccent}</span>
            </h1>

            <p className={styles.lead}>{content.lead}</p>

            <div className={styles.actions}>
              <a href="#effects" className={styles.primary}>
                {content.browse}
              </a>
              <Link href={`/effects/${FEATURED}`} className={styles.secondary}>
                {content.try}
              </Link>
            </div>
          </div>

          <dl className={styles.facts}>
            <div>
              <dt>{t.hero.statEffects}</dt>
              <dd>{liveModules.length}</dd>
            </div>
            <div>
              <dt>{t.hero.statStacks}</dt>
              <dd>4 + Auto</dd>
            </div>
            <div>
              <dt>{t.hero.statVariants}</dt>
              <dd>3</dd>
            </div>
            <div>
              <dt>{t.hero.statLangs}</dt>
              <dd>ZH / EN</dd>
            </div>
          </dl>
        </div>

        <div className={styles.workbenchCard}>
          <div className={styles.stagePane}>
            <div className={styles.paneBar}>
              <span className={styles.stageBadge}>
                <span className={styles.liveDot} aria-hidden />
                {content.liveStage}
              </span>
              <Link href={`/effects/${FEATURED}`} className={styles.openLink}>
                {content.openFull}
              </Link>
            </div>

            <div className={`${styles.stageCanvas} demoStage`}>
              <div className={styles.demoWrap}>
                {spec && Demo ? (
                  <Demo params={liveParams} locale={locale} />
                ) : null}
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
                    最大偏移：<code>strength = (1 - min(d / {radiusVal}, 1))^1.6</code>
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
                    Max offset: <code>strength = (1 - min(d / {radiusVal}, 1))^1.6</code>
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
                  surface: "library_card",
                  stack: "react",
                  variant: "full",
                  lang: locale,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
