"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import {
  CommunityApiError,
  resolveWorkShare,
  type SharedWorkView,
} from "@/lib/community";
import { SharedWorkViewer } from "./PublicWorkView";
import { UnavailableState } from "./UnavailableState";
import styles from "./community.module.css";

const SHARE_TOKEN_KEY = "fc-share-token";

export function SharedWorkPage() {
  const { t } = useLocale();
  const [view, setView] = useState<SharedWorkView | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    function onHashChange() {
      if (window.location.hash) setAttempt((value) => value + 1);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    let raw = "";
    try {
      raw = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : "";
      if (!raw) raw = window.sessionStorage.getItem(SHARE_TOKEN_KEY) ?? "";
      if (raw) window.sessionStorage.setItem(SHARE_TOKEN_KEY, raw);
    } catch {
      raw = window.location.hash.replace(/^#/, "");
    }
    if (window.location.hash || window.location.search) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    if (!raw || raw.length < 20) {
      try {
        window.sessionStorage.removeItem(SHARE_TOKEN_KEY);
      } catch {
        // Storage can be unavailable in strict privacy modes.
      }
      setStatus("unavailable");
      return;
    }
    setStatus("loading");
    resolveWorkShare(raw)
      .then((result) => {
        if (!active) return;
        setView(result);
        setStatus("ready");
      })
      .catch((caught: unknown) => {
        if (!active) return;
        if (caught instanceof CommunityApiError && caught.status === 404) {
          try {
            window.sessionStorage.removeItem(SHARE_TOKEN_KEY);
          } catch {
            // Ignore storage failures; the page still shows the generic state.
          }
        }
        setStatus("unavailable");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  if (status === "ready" && view) {
    return <SharedWorkViewer key={`${view.kind}-${view.versionNumber}-${view.expiresAt}`} view={view} />;
  }
  if (status === "loading") {
    return (
      <main className={styles.page}>
        <div className={styles.centerState} aria-busy="true" data-share-loading>
          <span className={styles.eyebrow}>{t.community.shareBadge}</span>
          <h1>{t.community.shareBadge}</h1>
          <p>{t.community.loading}</p>
        </div>
      </main>
    );
  }
  return (
    <UnavailableState
      variant="share"
      onRetry={() => setAttempt((value) => value + 1)}
    />
  );
}
