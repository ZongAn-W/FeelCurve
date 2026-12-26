"use client";

import Link from "next/link";
import { ThemeReveal } from "@/components/effects/ThemeReveal";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  THEME_STORAGE_KEY,
  useLocale,
  useTheme,
} from "@/components/providers/Providers";
import { liveModules } from "@/content/effects/registry";
import { AccountMenu } from "./AccountMenu";
import { CommandPalette } from "./CommandPalette";
import styles from "./TopBar.module.css";

const REPO_URL = "https://github.com/ZongAn-W/FeelCurve";
const FIRST_EFFECT = liveModules[0]?.spec.slug ?? "magnetic-button";

function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="3.1" stroke="currentColor" strokeWidth="1.35" />
      <path
        d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M13.4 10.1A5.8 5.8 0 0 1 5.9 2.6a5.8 5.8 0 1 0 7.5 7.5Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function TopBar({
  compact = false,
  homeAction = false,
}: {
  compact?: boolean;
  /** Tuning pages already are the destination of the default CTA, so swap it for a way back home. */
  homeAction?: boolean;
}) {
  const { locale, toggleLocale, t } = useLocale();
  const { theme, setTheme } = useTheme();
  const { user, loading } = useAuth();
  const actionHref = homeAction ? "/" : `/effects/${FIRST_EFFECT}`;
  const actionLabel = homeAction ? t.auth.backHome : t.nav.cta;
  const actionShortLabel = homeAction
    ? locale === "zh" ? "首页" : "Home"
    : locale === "zh" ? "调参" : "Tune";
  const themeToggleLabel =
    theme === "light"
      ? locale === "zh"
        ? "切换到深色主题"
        : "Switch to dark theme"
      : locale === "zh"
        ? "切换到浅色主题"
        : "Switch to light theme";
  const themeToggleTitle =
    theme === "light"
      ? locale === "zh"
        ? "深色模式"
        : "Dark mode"
      : locale === "zh"
        ? "浅色模式"
        : "Light mode";

  return (
    <header className={`${styles.header} ${compact ? styles.compact : ""}`}>
      <div className={`shell ${styles.bar}`}>
        <div className={styles.left}>
          <Link href="/" className={styles.brand} aria-label={t.brand}>
            <span className={styles.mark} aria-hidden>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 12.5C6.2 12.5 7 3.5 13 3.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="12.5" cy="3.5" r="1.6" fill="currentColor" />
              </svg>
            </span>
            <span className={styles.wordmark}>{t.brand}</span>
            <span className={styles.latin}>{t.brandLatin}</span>
          </Link>

          <nav
            className={styles.nav}
            aria-label={locale === "zh" ? "主导航" : "Main navigation"}
          >
            <Link
              href="/"
              onClick={(event) => {
                if (window.location.pathname !== "/") return;
                event.preventDefault();
                if (window.location.hash) {
                  window.history.replaceState(null, "", "/");
                }
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "auto"
                    : "smooth",
                });
              }}
            >
              {t.nav.home}
            </Link>
            <a href="/#effects">{t.nav.effects}</a>
            <a href="/#method">{t.nav.method}</a>
            <a href="/#faq">{t.nav.about}</a>
          </nav>
        </div>

        <div className={styles.actions}>
          <CommandPalette />

          <ThemeReveal
            bare
            className={styles.iconBtn}
            storageKey={THEME_STORAGE_KEY}
            label={themeToggleLabel}
            ariaLabel={themeToggleLabel}
            title={themeToggleTitle}
            onThemeChange={setTheme}
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
          </ThemeReveal>

          <button
            type="button"
            onClick={toggleLocale}
            className={styles.locale}
            aria-label={locale === "zh" ? "Switch to English" : "切换到中文"}
          >
            {locale === "zh" ? "EN" : "中文"}
          </button>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
            className={styles.github}
            aria-label={t.nav.github}
          >
            <GithubIcon />
            <span className={styles.githubLabel}>{t.nav.github}</span>
            <span className={styles.githubArrow} aria-hidden>
              ↗
            </span>
          </a>

          {loading ? (
            <span className={styles.accountPending} aria-hidden />
          ) : user ? (
            <AccountMenu user={user} />
          ) : (
            <Link href="/login" className={styles.login}>
              {t.auth.login}
            </Link>
          )}

          <Link href={actionHref} className={styles.cta}>
            <span className={styles.ctaText}>{actionLabel}</span>
            <span className={styles.ctaShort}>{actionShortLabel}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
