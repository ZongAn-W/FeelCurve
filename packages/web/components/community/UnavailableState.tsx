"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import styles from "./community.module.css";

export function UnavailableState({
  variant,
  onRetry,
}: {
  variant: "work" | "profile" | "share";
  onRetry?: () => void;
}) {
  const { t } = useLocale();
  const title =
    variant === "profile"
      ? t.community.profileUnavailableTitle
      : variant === "share"
        ? t.community.shareUnavailableTitle
        : t.community.publicUnavailableTitle;
  const lead =
    variant === "profile"
      ? t.community.profileUnavailableLead
      : variant === "share"
        ? t.community.shareUnavailableLead
        : t.community.publicUnavailableLead;
  return (
    <main className={styles.page}>
      <div className={styles.centerState} data-unavailable={variant}>
        <span className={styles.eyebrow}>FEELCURVE</span>
        <h1>{title}</h1>
        <p>{lead}</p>
        <div className={styles.centerStateActions}>
          {onRetry ? (
            <button type="button" className={styles.primaryBtn} onClick={onRetry}>
              {variant === "share" ? t.community.shareTryAgain : t.community.retry}
            </button>
          ) : null}
          <Link href={variant === "share" ? "/" : "/community"} className={styles.ghostBtn}>
            {variant === "share" ? t.community.backHome : t.community.backCommunity}
          </Link>
        </div>
      </div>
    </main>
  );
}
