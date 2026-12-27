"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { getEffectModule } from "@/content/effects/registry";
import { AuthApiError } from "@/lib/auth";
import { fetchMyFavoriteSlugs } from "@/lib/reactions";
import { EffectGrid } from "./EffectGrid";
import { SiteFooter } from "./SiteFooter";
import { TopBar } from "./TopBar";
import styles from "./FavoritesView.module.css";

export function FavoritesView() {
  const { t } = useLocale();
  const { user, loading: authLoading, refresh } = useAuth();
  const [slugs, setSlugs] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const copy = t.favorites;

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!user) {
      setSlugs(null);
      setFailed(false);
      return;
    }

    let active = true;
    setSlugs(null);
    setFailed(false);
    fetchMyFavoriteSlugs()
      .then((next) => {
        if (active) {
          setSlugs(next);
        }
      })
      .catch(async (caught: unknown) => {
        if (!active) {
          return;
        }
        if (caught instanceof AuthApiError && caught.status === 401) {
          await refresh();
          return;
        }
        if (active) {
          setFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, user, refresh, attempt]);

  const modules = (slugs ?? []).flatMap((slug) => {
    const module = getEffectModule(slug);
    return module ? [module] : [];
  });
  const ready = !authLoading && Boolean(user) && slugs !== null && !failed;

  return (
    <div className={styles.page}>
      <TopBar />
      <main className={`shell ${styles.main}`}>
        <header className={styles.head}>
          <div>
            <h1 className={styles.title}>{copy.title}</h1>
            <p className={styles.subtitle}>{copy.subtitle}</p>
          </div>
          {ready ? (
            <p className={styles.count} role="status" aria-live="polite">
              {copy.count.replace("{count}", String(modules.length))}
            </p>
          ) : null}
        </header>

        {authLoading || (user && slugs === null && !failed) ? (
          <section className={styles.state} aria-busy="true">
            <p className={styles.status} role="status">
              {copy.loading}
            </p>
          </section>
        ) : !user ? (
          <section className={styles.state}>
            <h2>{copy.loginTitle}</h2>
            <p>{copy.loginDescription}</p>
            <Link href="/login?next=%2Ffavorites" className={styles.primary}>
              {copy.login}
            </Link>
          </section>
        ) : failed ? (
          <section className={styles.state}>
            <p role="alert">{copy.error}</p>
            <button
              type="button"
              className={styles.primary}
              onClick={() => setAttempt((value) => value + 1)}
            >
              {copy.retry}
            </button>
          </section>
        ) : modules.length === 0 ? (
          <section className={styles.state}>
            <h2>{copy.emptyTitle}</h2>
            <p>{copy.emptyDescription}</p>
            <Link href="/effects" className={styles.primary}>
              {copy.browse}
            </Link>
          </section>
        ) : (
          <EffectGrid modules={modules} />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
