"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  useLocale,
  useTheme,
  type SiteTheme,
} from "@/components/providers/Providers";
import { liveModules } from "@/content/effects/registry";
import type { Locale } from "@/lib/i18n";
import { HeroWorkbench } from "./HeroWorkbench";
import styles from "./HomeHero.module.css";

const FEATURED = (liveModules[0]?.spec.slug ?? "magnetic-button") as string;

/** Intrinsic size of every recorded hero demo (see scripts/record-hero-demo.mjs). */
const DEMO_WIDTH = 1278;
const DEMO_HEIGHT = 434;

/**
 * `?hero-record=1` swaps the looping video back to the live workbench.
 * The recorder uses that mode to capture a fresh demo from the real controls.
 * It is read after mount so the statically prerendered page stays video-only
 * and hydration never diverges.
 */
const RECORDING_QUERY = "hero-record";

function demoAssets(theme: SiteTheme, locale: Locale) {
  const base = `/demos/hero-demo-${theme}-${locale}`;
  return { video: `${base}.mp4`, poster: `${base}-poster.webp` };
}

const copy = {
  zh: {
    badge: "开源免费 · 15 个可交互微交互",
    lead: "15 个可直接试玩的微交互组件。拖滑块调好手感，复制提示词就能放进项目里。",
    browse: "浏览效果库",
    try: "打开磁吸按钮",
    openWorkbench: "打开磁吸按钮完整工作台",
  },
  en: {
    badge: "Open source · 15 micro-interactions",
    lead: "15 interactive motion components you can try right here. Adjust the feel with sliders, copy the prompt, and drop it into your app.",
    browse: "Browse effects",
    try: "Open Magnetic Button",
    openWorkbench: "Open the Magnetic Button workbench",
  },
} as const;

export function HomeHero() {
  const { locale, t } = useLocale();
  const { theme } = useTheme();
  const content = copy[locale];
  const [recording, setRecording] = useState(false);
  const assets = demoAssets(theme, locale);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get(RECORDING_QUERY) === "1") {
      setRecording(true);
    }
  }, []);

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

        {recording ? (
          <HeroWorkbench />
        ) : (
          <div className={`${styles.workbenchCard} ${styles.videoCard}`}>
            <Link
              href={`/effects/${FEATURED}`}
              className={styles.demoLink}
              aria-label={content.openWorkbench}
            >
              <video
                key={`${theme}-${locale}`}
                className={styles.demoVideo}
                width={DEMO_WIDTH}
                height={DEMO_HEIGHT}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={assets.poster}
                aria-hidden="true"
                tabIndex={-1}
                draggable={false}
                disablePictureInPicture
              >
                <source src={assets.video} type="video/mp4" />
              </video>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
