"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { ThemeReveal } from "@/components/effects/ThemeReveal";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  THEME_STORAGE_KEY,
  useLocale,
  useTheme,
} from "@/components/providers/Providers";
import { BrandMark } from "@/components/ui/BrandMark";
import { GithubIcon } from "@/components/ui/GithubIcon";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { REPO_URL } from "@/lib/site-info";
import { recordGrowth } from "@/lib/growth";
import { useAssetsFeature } from "@/components/assets/AssetsFeatureProvider";
import { beginSharedPreview } from "@/lib/shared-preview-transition";
import { SCROLL_POSITION_SYNC } from "@/lib/scroll-state";
import { setupPath } from "@/lib/mcp/setup";
import { SlidingNavIndicator } from "./SlidingNavIndicator";
import { AccountMenu } from "./AccountMenu";
import { CommandPalette } from "./CommandPalette";
import { prepareLibraryReturn } from "./catalogNavigation";
import styles from "./TopBar.module.css";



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

export function TopBar({
  compact = false,
  homeAction: returnToLibrary = false,
  transitionSlug,
}: {
  compact?: boolean;
  /** Workbench navigation. Keep the existing prop name for callers. */
  homeAction?: boolean;
  transitionSlug?: string;
}) {
  const { locale, toggleLocale, t } = useLocale();
  const { theme, setTheme } = useTheme();
  const { user, loading } = useAuth();
  const { community: communityEnabled } = useAssetsFeature();
  const pathname = usePathname();
  const SectionLink = pathname === "/" ? "a" : Link;
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState<"method" | "faq" | null>(null);
  const home = pathname === "/";
  const library = pathname === "/effects" || pathname.startsWith("/effects/");
  const libraryReturn = returnToLibrary
    ? {
        scroll: false,
        onNavigate: () => {
          prepareLibraryReturn();
        },
      }
    : {};
  const FIRST_EFFECT = useCatalog().modules[0]?.spec.slug;
  const actionHref = returnToLibrary || !FIRST_EFFECT ? "/effects" : `/effects/${FIRST_EFFECT}`;
  const actionLabel = returnToLibrary ? t.detail.back : t.nav.cta;
  const actionShortLabel = returnToLibrary ? t.nav.effects : t.effects.tune;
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

  useLayoutEffect(() => {
    const method = home ? document.getElementById("method") : null;
    const faq = home ? document.getElementById("faq") : null;
    const updateScrolled = () => {
      const next = window.scrollY > 4;
      setScrolled((current) => (current === next ? current : next));
      if (!home) return;
      // Short sections near the footer cannot always reach the sticky header.
      const line = Math.max(80, window.innerHeight * 0.25);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const inFaq = faq && (faq.getBoundingClientRect().top <= line || atEnd);
      setSection(inFaq ? "faq" : method && method.getBoundingClientRect().top <= line ? "method" : null);
    };
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    window.addEventListener(SCROLL_POSITION_SYNC, updateScrolled);
    if (home) window.addEventListener("resize", updateScrolled);
    return () => {
      window.removeEventListener("scroll", updateScrolled);
      window.removeEventListener(SCROLL_POSITION_SYNC, updateScrolled);
      if (home) window.removeEventListener("resize", updateScrolled);
    };
  }, [pathname, home]);

  return (
    <header
      className={`${styles.header} ${compact ? styles.compact : ""} ${scrolled ? styles.scrolled : ""}`}
    >
      <div className={`shell ${styles.bar}`}>
        <div className={styles.left}>
          <Link href="/" className={styles.brand} aria-label={t.brand}>
            <BrandMark size={26} interactive />
            <span className={styles.wordmark}>{t.brand}</span>
            <span className={styles.latin}>{t.brandLatin}</span>
          </Link>

          <nav
            className={styles.nav}
            aria-label={locale === "zh" ? "主导航" : "Main navigation"}
          >
            <Link
              href="/"
              aria-current={home && !section ? "page" : undefined}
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
            <Link
              href="/effects"
              aria-current={library ? (returnToLibrary ? "location" : "page") : undefined}
              {...libraryReturn}
              onClick={() => {
                if (returnToLibrary && transitionSlug) {
                  beginSharedPreview(transitionSlug, undefined, "back");
                }
                recordGrowth("cta_click", { target: "nav_effects" });
              }}
            >{t.nav.effects}</Link>
            {communityEnabled ? (
              <Link
                href="/community"
                aria-current={pathname === "/community" ? "page" : undefined}
              >
                {t.community.nav}
              </Link>
            ) : null}
            <Link href={setupPath} className={styles.mcp} aria-label={t.nav.mcp}
              aria-current={pathname === setupPath ? "page" : undefined}
              onClick={() => recordGrowth("cta_click", { target: "nav_mcp" })}>
              <svg aria-hidden width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="m10 4 1.5-1.5a4.24 4.24 0 0 1 6 6L14 12a4.24 4.24 0 0 1-6 0M10 16l-1.5 1.5a4.24 4.24 0 0 1-6-6L6 8a4.24 4.24 0 0 1 6 0" />
              </svg>
              MCP
            </Link>
            <SectionLink href="/#method" aria-current={home && section === "method" ? "location" : undefined}>
              {t.nav.method}
            </SectionLink>
            <SectionLink href="/#faq" aria-current={home && section === "faq" ? "location" : undefined}>
              {t.nav.about}
            </SectionLink>
            <SlidingNavIndicator />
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
          </a>

          {loading ? (
            <span className={styles.accountPending} aria-hidden />
          ) : user ? (
            <AccountMenu user={user} />
          ) : (
            <Link href="/login" className={styles.login} onClick={() => recordGrowth("cta_click", { target: "nav_login" })}>
              {t.auth.login}
            </Link>
          )}

          <div
            className={styles.ctaSlot}
            data-alternate={returnToLibrary ? t.nav.cta : t.detail.back}
            data-alternate-short={returnToLibrary ? t.effects.tune : t.nav.effects}
          >
            <Link
              href={actionHref}
              {...libraryReturn}
              aria-label={returnToLibrary ? actionLabel : undefined}
              className={styles.cta}
              onClick={() => {
                if (returnToLibrary && transitionSlug) {
                  beginSharedPreview(transitionSlug, undefined, "back");
                }
                recordGrowth("cta_click", returnToLibrary
                  ? { target: "browse_effects" }
                  : { target: "effect_card", slug: FIRST_EFFECT });
              }}
            >
              <span className={styles.ctaText}>{actionLabel}</span>
              <span className={styles.ctaShort}>{actionShortLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
