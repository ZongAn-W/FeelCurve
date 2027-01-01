"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { LayoutGroup, motion } from "motion/react";
import { useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  useLocale,
  useTheme,
  type SiteTheme,
} from "@/components/providers/Providers";
import { GithubIcon } from "@/components/ui/GithubIcon";
import { useCatalog } from "@/components/providers/CatalogProvider";
import type { Locale } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { REPO_URL } from "@/lib/site-info";
import { recordGrowth } from "@/lib/growth";
import styles from "./HomeHero.module.css";

const HeroWorkbench = dynamic(() => import("./HeroWorkbench").then((mod) => mod.HeroWorkbench));
const FEATURED = "magnetic-button";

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
    mcp: "接入 MCP",
    issue: "提交 Issue",
    star: "点个 Star",
    openWorkbench: "打开磁吸按钮完整工作台",
  },
  en: {
    browse: "Browse effects",
    try: "Open Magnetic Button",
    mcp: "Connect MCP",
    issue: "Open an issue",
    star: "Star on GitHub",
    openWorkbench: "Open the Magnetic Button workbench",
  },
} as const;

export function HomeHero() {
  const canOpen=useCatalog().modules.some(m=>m.spec.slug===FEATURED);
  const { locale, t } = useLocale();
  const content = copy[locale];
  const rotations = t.hero.rotations;
  const [rotationIndex, setRotationIndex] = useState(0);
  const [pausedByHover, setPausedByHover] = useState(false);
  const reducedMotion = useReducedMotion();
  const rotation = rotations[rotationIndex] ?? rotations[0];
  const plateTransition = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 42, mass: 0.7 };

  useEffect(() => {
    if (reducedMotion || rotations.length < 2 || pausedByHover) return;

    const interval = window.setInterval(() => {
      setRotationIndex((index) => (index + 1) % rotations.length);
    }, 3400);

    return () => window.clearInterval(interval);
  }, [reducedMotion, rotations.length, pausedByHover]);

  function previewRotation(index: number, event: ReactPointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse") return;
    setRotationIndex(index);
    setPausedByHover(true);
  }

  function resumeRotation(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") setPausedByHover(false);
  }

  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={`shell ${styles.headerGrid}`}>
        <h1 id="home-title" className={styles.title} aria-live="off">
          <span className={styles.titleLead}>
            <span
              key={`verb-${locale}-${rotation.verb}`}
              className={`${styles.rotatingWord} ${styles.titleVerb}`}
            >
              {rotation.verb}
            </span>
            {locale === "en" ? " " : ""}
            <span
              key={`subject-${locale}-${rotation.subject}`}
              className={styles.rotatingWord}
            >
              {rotation.subject}
            </span>
            {t.hero.rotationSeparator}
          </span>
          <span className={styles.titleResult}>
            <span className={styles.fixedWord}>{t.hero.rotationBridge}</span>
            {locale === "en" ? " " : ""}
            <span
              key={`result-${locale}-${rotation.result}`}
              className={styles.rotatingWord}
            >
              {rotation.result}
            </span>
            {t.hero.rotationEnding}
          </span>
        </h1>
        <div className={styles.actions}>
          <LayoutGroup id="home-hero-actions">
            <div className={styles.featuredActions} onPointerLeave={resumeRotation}>
              <Link
                href="/effects"
                className={`${styles.featureAction} ${rotationIndex === 0 ? styles.featureActionActive : ""}`}
                onClick={() => recordGrowth("cta_click", { target: "browse_effects" })}
                onPointerEnter={(event) => previewRotation(0, event)}
              >
                {rotationIndex === 0 && (
                  <motion.span
                    layoutId="home-hero-active-action"
                    className={styles.activeActionPlate}
                    transition={plateTransition}
                    aria-hidden="true"
                  />
                )}
                <span className={styles.featureActionLabel}>{content.browse}</span>
              </Link>
              {canOpen && <Link
                href={`/effects/${FEATURED}`}
                className={`${styles.featureAction} ${rotationIndex === 1 ? styles.featureActionActive : ""}`}
                onClick={() => recordGrowth("cta_click", { target: "open_in_effects", slug: FEATURED })}
                onPointerEnter={(event) => previewRotation(1, event)}
              >
                {rotationIndex === 1 && (
                  <motion.span
                    layoutId="home-hero-active-action"
                    className={styles.activeActionPlate}
                    transition={plateTransition}
                    aria-hidden="true"
                  />
                )}
                <span className={styles.featureActionLabel}>{content.try}</span>
              </Link>}
              <Link
                href="/mcp/setup"
                className={`${styles.featureAction} ${rotationIndex === 2 ? styles.featureActionActive : ""}`}
                onClick={() => recordGrowth("cta_click", { target: "mcp_setup" })}
                onPointerEnter={(event) => previewRotation(2, event)}
              >
                {rotationIndex === 2 && (
                  <motion.span
                    layoutId="home-hero-active-action"
                    className={styles.activeActionPlate}
                    transition={plateTransition}
                    aria-hidden="true"
                  />
                )}
                <span className={styles.featureActionLabel}>{content.mcp}</span>
              </Link>
            </div>
          </LayoutGroup>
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
    </section>
  );
}

export function WorkbenchDemo() {
  const canOpen=useCatalog().modules.some(m=>m.spec.slug===FEATURED);
  const { locale } = useLocale();
  const { theme } = useTheme();
  const content = copy[locale];
  const [recording, setRecording] = useState(false);
  const assets = demoAssets(theme, locale);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get(RECORDING_QUERY) === "1") {
      setRecording(true);
    }
  }, []);

  if(!canOpen)return null;
  return (
    <div className={`shell ${styles.demoSection}`}>
      {recording ? (
        <HeroWorkbench />
      ) : (
        <div className={`${styles.workbenchCard} ${styles.videoCard}`}>
          <Link
            href={`/effects/${FEATURED}`}
            className={styles.demoLink}
            aria-label={content.openWorkbench}
            onClick={() => recordGrowth("cta_click", { target: "open_in_effects", slug: FEATURED })}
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
  );
}
