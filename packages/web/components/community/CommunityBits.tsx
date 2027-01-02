"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import type { CoverKey, PublicSourceLink } from "@/lib/community";
import styles from "./community.module.css";

export function coverClass(key: string | null | undefined): string {
  switch (key) {
    case "aurora":
      return styles.coverAurora;
    case "dune":
      return styles.coverDune;
    case "grid":
      return styles.coverGrid;
    case "ink":
      return styles.coverInk;
    default:
      return styles.coverNone;
  }
}

export function sourceKind(source: PublicSourceLink): "preset" | "collection" {
  return source.kind === "collection" ? "collection" : "preset";
}

export function formatDate(iso: string | null | undefined, locale: "zh" | "en"): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(iso: string | null | undefined, locale: "zh" | "en"): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function SourceChain({
  chain,
  compact = false,
}: {
  chain: PublicSourceLink[];
  compact?: boolean;
}) {
  const { locale, t } = useLocale();
  if (!chain.length) return null;
  return (
    <ol className={styles.sourceList} data-source-chain>
      {chain.map((source, index) => (
        <li key={`${source.workId ?? "unavailable"}-${index}`} className={styles.sourceItem}>
          {source.available && source.workId && source.handle ? (
            <span>
              <Link href={`/u/${encodeURIComponent(source.handle)}`}>
                @{source.handle}
              </Link>
              {source.kind === "collection" ? (
                <>
                  {" "}
                  ·{" "}
                  <Link href={`/c/${encodeURIComponent(source.workId)}`}>
                    {source.title}
                  </Link>
                </>
              ) : (
                <>
                  {" "}
                  ·{" "}
                  <Link href={`/p/${encodeURIComponent(source.workId)}`}>
                    {source.title}
                  </Link>
                </>
              )}
              {source.versionNumber ? (
                <span className={styles.muted}>
                  {" "}
                  · {t.community.versionLabel.replace("{version}", String(source.versionNumber))}
                </span>
              ) : null}
            </span>
          ) : (
            <span className={styles.sourceUnavailable}>
              {t.community.sourceUnavailable}
            </span>
          )}
          {!compact && index === 0 ? (
            <span className={styles.muted} style={{ marginLeft: "auto", fontSize: "0.68rem" }}>
              {t.community.sourceDirect}
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export function CoverHero({
  coverKey,
  glyph,
  className,
}: {
  coverKey: CoverKey | string | null;
  glyph?: string;
  className?: string;
}) {
  return (
    <div className={`${styles.cover} ${coverClass(coverKey)} ${className ?? ""}`} aria-hidden>
      {glyph ? <span className={styles.coverGlyph}>{glyph}</span> : null}
    </div>
  );
}

export function kindLabel(kind: string, t: ReturnType<typeof useLocale>["t"]): string {
  return kind === "collection" ? t.community.kindCollection : t.community.kindPreset;
}
