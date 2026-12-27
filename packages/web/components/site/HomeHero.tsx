"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  useLocale,
  useTheme,
  type SiteTheme,
} from "@/components/providers/Providers";
import { GithubIcon } from "@/components/ui/GithubIcon";
import { livePromptModules } from "@/content/effects/prompt-modules";
import type { Locale } from "@/lib/i18n";
import { REPO_URL } from "@/lib/site-info";
import styles from "./HomeHero.module.css";

const HeroWorkbench = dynamic(() => import("./HeroWorkbench").then((mod) => mod.HeroWorkbench));
const FEATURED = (livePromptModules[0]?.spec.slug ?? "magnetic-button") as string;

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
    browse: "浏览效果库",
    try: "打开磁吸按钮",
    issue: "提交 Issue",
    star: "点个 Star",
    openWorkbench: "打开磁吸按钮完整工作台",
  },
  en: {
    browse: "Browse effects",
    try: "Open Magnetic Button",
    issue: "Open an issue",
    star: "Star on GitHub",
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
              <span>{t.hero.eyebrow.replace("{count}", String(livePromptModules.length))}</span>
            </div>

            <h1 id="home-title" className={styles.title}>
              <span>{t.hero.title}</span>
              <span className={styles.titleAccent}>{t.hero.titleAccent}</span>
            </h1>

            <p className={styles.lead}>{t.hero.lead}</p>

            <div className={styles.actions}>
              <Link href="/effects" className={styles.primary}>
                {content.browse}
              </Link>
              <Link href={`/effects/${FEATURED}`} className={styles.secondary}>
                {content.try}
              </Link>
              <div className={styles.githubActions}>
                <a
                  href={REPO_URL + "/issues/new"}
                  className={styles.secondary}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GithubIcon />
                  {content.issue}
                </a>
                <a
                  href={REPO_URL}
                  className={styles.secondary}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <path
                      d="M8 1.2 10.1 5.6 15 6.3 11.5 9.7 12.3 14.5 8 12.2 3.7 14.5 4.5 9.7 1 6.3 5.9 5.6Z"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {content.star}
                </a>
              </div>
            </div>
          </div>

          <dl className={styles.facts}>
            <div>
              <dt>{t.hero.statEffects}</dt>
              <dd>{livePromptModules.length}</dd>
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
