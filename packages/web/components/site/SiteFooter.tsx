"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import { liveModules } from "@/content/effects/registry";
import { effectGroups } from "@/lib/effect-catalog";
import { ICP_LICENSE, ICP_LICENSE_URL, SITE_NAME } from "@/lib/site-info";
import styles from "./SiteFooter.module.css";

const REPO_URL = "https://github.com/ZongAn-W/FeelCurve";

const copy = {
  zh: {
    tagline: `调好动效，复制给 AI。${liveModules.length} 个可在线调参的微交互组件与提示词。`,
    columns: {
      effects: "全部效果",
      categories: "分类",
      resources: "资源",
      about: "关于",
    },
    resources: [
      { label: "GitHub 仓库", href: REPO_URL },
      { label: "提示词导出说明", href: `${REPO_URL}#readme` },
      { label: "更新日志", href: `${REPO_URL}/commits/main` },
    ],
    license: "代码许可 MIT",
    contentLicense: "内容许可 CC BY 4.0",
    privacy: "隐私说明",
    built: "Next.js · Motion · Tailwind CSS",
  },
  en: {
    tagline: `Tune motion, paste to AI. Try ${liveModules.length} micro-interactions with prompts that update as you adjust the controls.`,
    columns: {
      effects: "All effects",
      categories: "Categories",
      resources: "Resources",
      about: "About",
    },
    resources: [
      { label: "GitHub repository", href: REPO_URL },
      { label: "Prompt export guide", href: `${REPO_URL}#readme` },
      { label: "Changelog", href: `${REPO_URL}/commits/main` },
    ],
    license: "Code: MIT",
    contentLicense: "Content: CC BY 4.0",
    privacy: "Privacy",
    built: "Next.js · Motion · Tailwind CSS",
  },
} as const;

export function SiteFooter() {
  const { locale } = useLocale();
  const content = copy[locale];

  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.main}`}>
        <div className={styles.topGrid}>
          <div className={styles.brandCol}>
            <Link href="/" className={styles.mark} aria-label={SITE_NAME}>
              <span className={styles.markSquare} aria-hidden>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 12.5C6.2 12.5 7 3.5 13 3.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="12.5" cy="3.5" r="1.6" fill="currentColor" />
                </svg>
              </span>
              <span className={styles.markName}>
                {locale === "zh" ? "手感" : "FeelCurve"}
              </span>
              <span className={styles.markLatin}>
                {locale === "zh" ? "FeelCurve" : "手感"}
              </span>
            </Link>
            <p className={styles.tagline}>{content.tagline}</p>
          </div>

          <nav
            className={styles.columns}
            aria-label={locale === "zh" ? "页脚导航" : "Footer navigation"}
          >
            <div className={styles.effectColumn}>
              <h3>{content.columns.effects}</h3>
              <ul className={styles.effectList}>
                {liveModules.map(({ spec }) => (
                  <li key={spec.slug}>
                    <Link href={`/effects/${spec.slug}`}>
                      {spec.name[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3>{content.columns.categories}</h3>
              <ul>
                {effectGroups
                  .filter(({ id }) => id !== "all")
                  .map(({ id, label }) => (
                    <li key={id}>
                      <a href="/#effects">{label[locale]}</a>
                    </li>
                  ))}
              </ul>
            </div>

            <div>
              <h3>{content.columns.resources}</h3>
              <ul>
                {content.resources.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3>{content.columns.about}</h3>
              <ul>
                <li>
                  <Link href="/privacy">{content.privacy}</Link>
                </li>
                <li>
                  <a
                    href={`${REPO_URL}/blob/main/LICENSE`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {content.license}
                  </a>
                </li>
                <li>
                  <a
                    href={`${REPO_URL}/blob/main/LICENSE-CONTENT`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {content.contentLicense}
                  </a>
                </li>
                <li>
                  <a
                    href={ICP_LICENSE_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {ICP_LICENSE}
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className={styles.bottom}>
          <span>© 2026 {SITE_NAME}</span>
          <span>{content.built}</span>
        </div>
      </div>
    </footer>
  );
}
