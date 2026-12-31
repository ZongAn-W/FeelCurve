"use client";

import { useId, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import {
  AuthApiError,
  changeEmail,
  isPlausibleEmail,
  sendChangeEmailCode,
} from "@/lib/auth";
import { accountFeedbackText, type AccountFeedback } from "./accountFeedback";
import { useResendCountdown } from "./useResendCountdown";
import styles from "./AccountView.module.css";

export function EmailCard() {
  const { t } = useLocale();
  const copy = t.account;
  const { user, refresh } = useAuth();
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [codeSentTo, setCodeSentTo] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AccountFeedback | null>(null);
  const [pending, setPending] = useState<"send" | "confirm" | null>(null);
  const { seconds, start } = useResendCountdown();
  const fieldPrefix = useId();
  const emailId = fieldPrefix + "-email";
  const passwordId = fieldPrefix + "-password";
  const codeId = fieldPrefix + "-code";

  if (!user) return null;

  const normalizedEmail = newEmail.trim().toLowerCase();
  const codeSent =
    codeSentTo !== null && codeSentTo === normalizedEmail;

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
    if (!isPlausibleEmail(normalizedEmail)) {
      setFeedback({ kind: "error", code: "INVALID_EMAIL" });
      return;
    }
    if (user.hasPassword && password.length === 0) {
      setFeedback({ kind: "error", code: "CURRENT_PASSWORD_REQUIRED" });
      return;
    }

    setPending("send");
    setFeedback(null);
    try {
      await sendChangeEmailCode({
        email: normalizedEmail,
        ...(user.hasPassword ? { currentPassword: password } : {}),
      });
      setCodeSentTo(normalizedEmail);
      setCode("");
      setFeedback({ kind: "success", code: "EMAIL_CODE_SENT" });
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
      await changeEmail({
        email: normalizedEmail,
        code,
        ...(user.hasPassword ? { currentPassword: password } : {}),
      });
      setNewEmail("");
      setPassword("");
      setCode("");
      setCodeSentTo(null);
      setFeedback({ kind: "success", code: "EMAIL_CHANGED" });
      await refresh();
    } catch (caught) {
      handleError(caught);
    } finally {
      setPending(null);
    }
  }

  return (
    <section className={styles.card} aria-labelledby="account-email-title">
      <div className={styles.cardHead}>
        <div>
          <h2 id="account-email-title" className={styles.cardTitle}>
            {copy.emailTitle}
          </h2>
          <p className={styles.cardDescription}>{copy.emailDescription}</p>
        </div>
      </div>

      <p className={styles.currentValue}>
        <span className={styles.currentLabel}>{copy.currentEmailLabel}</span>
        <span>{user.email}</span>
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={emailId}>
            {copy.newEmailLabel}
          </label>
          <input
            id={emailId}
            className={styles.input}
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            placeholder={copy.newEmailPlaceholder}
            value={newEmail}
            onChange={(event) => {
              setNewEmail(event.target.value);
              const next = event.target.value.trim().toLowerCase();
              if (codeSentTo !== null && codeSentTo !== next) {
                setCodeSentTo(null);
                setCode("");
              }
            }}
          />
        </div>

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
            disabled={pending !== null || seconds > 0}
          >
            {pending === "send"
              ? copy.sendingCode
              : seconds > 0
                ? copy.resendCountdown.replace("{seconds}", String(seconds))
                : codeSent
                  ? copy.resendEmailCode
                  : copy.sendEmailCode}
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
            className={styles.submit}
            disabled={pending !== null}
          >
            {pending === "confirm" ? copy.changingEmail : copy.confirmEmailChange}
          </button>
        ) : null}
      </form>
    </section>
  );
}
