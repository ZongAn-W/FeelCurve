"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { AuthApiError, logoutOtherSessions } from "@/lib/auth";
import { accountFeedbackText, type AccountFeedback } from "./accountFeedback";
import styles from "./AccountView.module.css";

export function SessionsCard() {
  const { t } = useLocale();
  const copy = t.account;
  const { user, refresh } = useAuth();
  const [feedback, setFeedback] = useState<AccountFeedback | null>(null);
  const [pending, setPending] = useState(false);

  if (!user) return null;

  async function handleLogoutOthers() {
    if (pending) return;
    setPending(true);
    setFeedback(null);
    try {
      await logoutOtherSessions();
      setFeedback({ kind: "success", code: "SESSIONS_SIGNED_OUT" });
      await refresh();
    } catch (caught) {
      if (caught instanceof AuthApiError) {
        if (caught.status === 401) {
          setFeedback({ kind: "error", code: "SESSION_EXPIRED" });
          await refresh();
        } else {
          setFeedback({ kind: "error", code: caught.code });
        }
      } else {
        setFeedback({ kind: "error", code: "NETWORK" });
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.card} aria-labelledby="account-sessions-title">
      <div className={styles.cardHead}>
        <div>
          <h2 id="account-sessions-title" className={styles.cardTitle}>
            {copy.sessionsTitle}
          </h2>
          <p className={styles.cardDescription}>
            {copy.sessionsDescription}
          </p>
        </div>
      </div>

      <div className={styles.cardActions}>
        <button
          type="button"
          className={styles.secondary}
          onClick={handleLogoutOthers}
          disabled={pending}
        >
          {pending ? copy.loggingOutOthers : copy.logoutOthers}
        </button>
      </div>

      {feedback ? (
        <p
          className={feedback.kind === "error" ? styles.error : styles.success}
          role={feedback.kind === "error" ? "alert" : "status"}
        >
          {accountFeedbackText(feedback.code, copy, t.auth)}
        </p>
      ) : null}
    </section>
  );
}
