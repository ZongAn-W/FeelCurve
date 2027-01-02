"use client";

import { useLocale } from "@/components/providers/Providers";
import { SiteFooter } from "@/components/site/SiteFooter";
import ui from "./asset-ui.module.css";
import styles from "./assets-view.module.css";

export function AssetsStateView({
  kind,
  nextPath,
}: {
  kind: "login" | "disabled" | "notFound" | "unavailable";
  nextPath?: string;
}) {
  const { t } = useLocale();
  const copy = t.assets;
  const title =
    kind === "login"
      ? copy.loginTitle
      : kind === "disabled"
        ? copy.featureOffTitle
        : copy.notFoundTitle;
  const description =
    kind === "login"
      ? copy.loginDescription
      : kind === "disabled"
        ? copy.featureOffDescription
        : copy.notFoundDescription;
  return (
    <div className={styles.page}>
      <main className={`shell ${styles.main}`}>
        <section className={styles.state}>
          <h1>{title}</h1>
          <p>{description}</p>
          <div className={styles.stateActions}>
            {kind === "login" ? (
              <a
                href={`/login?next=${encodeURIComponent(nextPath ?? "/me")}`}
                className={ui.primary}
              >
                {copy.login}
              </a>
            ) : null}
            <a href="/" className={ui.secondary}>
              {copy.backHome}
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
