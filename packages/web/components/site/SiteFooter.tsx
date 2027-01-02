"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import { BrandMark } from "@/components/ui/BrandMark";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { effectGroups } from "@/lib/effect-catalog";
import { useAssetsFeature } from "@/components/assets/AssetsFeatureProvider";
import { setupPath } from "@/lib/mcp/setup";
import { ICP_LICENSE, ICP_LICENSE_URL, REPO_URL, SITE_NAME } from "@/lib/site-info";
import styles from "./SiteFooter.module.css";

const buildCopy = (livePromptModules:{length:number}) => ({
  zh: {
    tagline: `调好动效，复制给 AI。${livePromptModules.length} 个可在线调参的微交互组件与提示词。`,
    columns: {
      categories: "分类",
      resources: "资源",
      about: "关于",
    },
    resources: [
      { label: "社区作品", href: "/community" },
      { label: "动效目录 (JSON)", href: "/catalog.json" },
      { label: "GitHub 仓库", href: REPO_URL },
      { label: "提示词导出说明", href: `${REPO_URL}#readme` },
      { label: "更新日志", href: `${REPO_URL}/commits/main` },
    ],
    license: "许可证 FeelCurve License 1.0",
    privacy: "隐私说明",
    built: "Next.js · Motion · Tailwind CSS",
  },
  en: {
    tagline: `Tune motion, paste to AI. Try ${livePromptModules.length} micro-interactions with prompts that update as you adjust the controls.`,
    columns: {
      categories: "Categories",
      resources: "Resources",
      about: "About",
    },
    resources: [
      { label: "Community", href: "/community" },
      { label: "Effect catalog (JSON)", href: "/catalog.json" },
      { label: "GitHub repository", href: REPO_URL },
      { label: "Prompt export guide", href: `${REPO_URL}#readme` },
      { label: "Changelog", href: `${REPO_URL}/commits/main` },
    ],
    license: "License: FeelCurve License 1.0",
    privacy: "Privacy",
    built: "Next.js · Motion · Tailwind CSS",
  },
} as const);

export function SiteFooter() {
  const { locale, t } = useLocale();
  const { community: communityEnabled } = useAssetsFeature();
  const {modules:livePromptModules}=useCatalog();
  const content = buildCopy(livePromptModules)[locale];

  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.main}`}>
        <div className={styles.topGrid}>
          <div className={styles.brandCol}>
            <Link href="/" className={styles.mark} aria-label={SITE_NAME}>
              <BrandMark size={26} interactive />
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
              <h3>{t.effects.featured}</h3>
              <ul className={styles.effectList}>
                {livePromptModules.slice(0, 4).map(({ spec }) => (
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
                {effectGroups.map(({ id, label }) => (
                  <li key={id}>
                    <Link href={`/effects?category=${id}`}>
                      {label[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3>{content.columns.resources}</h3>
              <ul>
                <li><Link href={setupPath}>{t.nav.mcp}</Link></li>
                {content.resources
                  .filter((item) => item.href !== "/community" || communityEnabled)
                  .map((item) => (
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
