"use client";

import { useId, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import {
  AuthApiError,
  deleteAccount,
  sendDeleteAccountCode,
} from "@/lib/auth";
import { accountFeedbackText, type AccountFeedback } from "./accountFeedback";
import { useResendCountdown } from "./useResendCountdown";
import styles from "./AccountView.module.css";

type DeleteAccountCardProps = {
  onDeleted: () => void;
};

export function DeleteAccountCard({ onDeleted }: DeleteAccountCardProps) {
  const { t } = useLocale();
  const copy = t.account;
  const { user, refresh } = useAuth();
  const [understood, setUnderstood] = useState(false);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [feedback, setFeedback] = useState<AccountFeedback | null>(null);
  const [pending, setPending] = useState<"send" | "confirm" | null>(null);
  const { seconds, start } = useResendCountdown();
  const fieldPrefix = useId();
  const passwordId = fieldPrefix + "-password";
  const codeId = fieldPrefix + "-code";

  if (!user) return null;

  function handleError(caught: unknown) {
    if (caught instanceof AuthApiError) {
      if (caught.code === "INVALID_CURRENT_PASSWORD") {
        setFeedback({ kind: "error", code: "INVALID_CURRENT_PASSWORD" });
      } else if (caught.status === 401) {
        setFeedback({ kind: "error", code: "SESSION_EXPIRED" });
        void refresh();
      } else {
        setFeedback({ kind: "error", code: caught.code });
      }
    } else {
      setFeedback({ kind: "error", code: "NETWORK" });
    }
  }

  async function handleSendCode() {
    if (pending || !user) return;
    if (!understood) {
      setFeedback({ kind: "error", code: "DELETE_CONFIRM_REQUIRED" });
      return;
    }
    if (user.hasPassword && password.length === 0) {
      setFeedback({ kind: "error", code: "CURRENT_PASSWORD_REQUIRED" });
      return;
    }

    setPending("send");
    setFeedback(null);
    try {
      await sendDeleteAccountCode(
        user.hasPassword ? password : undefined,
      );
      setCodeSent(true);
      setCode("");
      setFeedback({ kind: "success", code: "DELETE_CODE_SENT" });
      start();
    } catch (caught) {
      handleError(caught);
    } finally {
      setPending(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !user) return;
    if (!understood) {
      setFeedback({ kind: "error", code: "DELETE_CONFIRM_REQUIRED" });
      return;
    }
    if (!codeSent) {
      await handleSendCode();
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setFeedback({ kind: "error", code: "CODE_INVALID" });
      return;
    }
    if (user.hasPassword && password.length === 0) {
      setFeedback({ kind: "error", code: "CURRENT_PASSWORD_REQUIRED" });
      return;
    }

    setPending("confirm");
    setFeedback(null);
    try {
      await deleteAccount({
        code,
        ...(user.hasPassword ? { currentPassword: password } : {}),
      });
      setPassword("");
      setCode("");
      onDeleted();
      await refresh();
    } catch (caught) {
      handleError(caught);
    } finally {
      setPending(null);
    }
  }

  return (
    <section
      className={`${styles.card} ${styles.dangerCard}`}
      aria-labelledby="account-delete-title"
    >
      <div className={styles.cardHead}>
        <div>
          <h2
            id="account-delete-title"
            className={`${styles.cardTitle} ${styles.dangerTitle}`}
          >
            {copy.deleteTitle}
          </h2>
          <p className={styles.cardDescription}>{copy.deleteDescription}</p>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.checkboxField}>
          <input
            className={styles.checkbox}
            type="checkbox"
            checked={understood}
            onChange={(event) => setUnderstood(event.target.checked)}
          />
          <span>{copy.deleteConfirmLabel}</span>
        </label>

        {user.hasPassword ? (
          <div className={styles.field}>
            <label className={styles.label} htmlFor={passwordId}>
              {copy.currentPassword}
            </label>
            <input
              id={passwordId}
              className={styles.input}
              type="password"
              autoComplete="current-password"
              maxLength={200}
              placeholder={copy.currentPasswordPlaceholder}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
        ) : null}

        <div className={styles.inlineActions}>
          <button
            type="button"
            className={styles.secondary}
            onClick={handleSendCode}
            disabled={
              pending !== null || !understood || seconds > 0
            }
          >
            {pending === "send"
              ? copy.sendingCode
              : seconds > 0
                ? copy.resendCountdown.replace("{seconds}", String(seconds))
                : codeSent
                  ? copy.resendEmailCode
                  : copy.sendDeleteCode}
          </button>
        </div>

        {codeSent ? (
          <div className={styles.field}>
            <label className={styles.label} htmlFor={codeId}>
              {copy.emailCodeLabel}
            </label>
            <input
              id={codeId}
              className={styles.input}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder={copy.emailCodePlaceholder}
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
            />
          </div>
        ) : null}

        {feedback ? (
          <p
            className={
              feedback.kind === "error" ? styles.error : styles.success
            }
            role={feedback.kind === "error" ? "alert" : "status"}
          >
            {accountFeedbackText(feedback.code, copy, t.auth)}
          </p>
        ) : null}

        {codeSent ? (
          <button
            type="submit"
            className={`${styles.submit} ${styles.dangerSubmit}`}
            disabled={pending !== null || !understood}
          >
            {pending === "confirm" ? copy.deleting : copy.confirmDelete}
          </button>
        ) : null}
      </form>
    </section>
  );
}
