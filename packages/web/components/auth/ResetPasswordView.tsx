"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import { TopBar } from "@/components/site/TopBar";
import {
  AuthApiError,
  isPlausibleEmail,
  resetPassword,
  sendPasswordResetCode,
} from "@/lib/auth";
import { translateAuthError } from "@/lib/auth-errors";
import styles from "./AuthView.module.css";

export function ResetPasswordView() {
  const { locale, t } = useLocale();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [codeSentTo, setCodeSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const emailKey = email.trim().toLowerCase();
  const codeSent = codeSentTo === emailKey;
  const codeButtonDisabled =
    sendingCode || pending || (codeSent && cooldown > 0);
  const codeButtonLabel = sendingCode
    ? t.auth.sendingCode
    : codeSent && cooldown > 0
      ? t.auth.codeResendIn.replace("{seconds}", String(cooldown))
      : codeSent
        ? t.auth.resendCode
        : t.auth.sendCode;

  async function handleSendCode() {
    if (sendingCode || pending) return;
    const emailValue = email.trim().toLowerCase();
    if (!isPlausibleEmail(emailValue)) {
      setError(t.auth.errorInvalidEmail);
      return;
    }

    setSendingCode(true);
    setError(null);
    try {
      await sendPasswordResetCode(emailValue);
      setCodeSentTo(emailValue);
      setCooldown(60);
    } catch (caught) {
      if (caught instanceof AuthApiError) {
        setError(
          translateAuthError(caught.code, t.auth) ?? t.auth.errorGeneric,
        );
      } else {
        setError(t.auth.errorNetwork);
      }
    } finally {
      setSendingCode(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const emailValue = email.trim().toLowerCase();
    if (!isPlausibleEmail(emailValue)) {
      setError(t.auth.errorInvalidEmail);
      return;
    }
    if (!code) {
      setError(t.auth.errorCodeRequired);
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError(t.auth.errorCodeInvalid);
      return;
    }
    if (password.length < 12) {
      setError(t.auth.errorWeakPassword);
      return;
    }
    if (password.length > 72) {
      setError(t.auth.errorPasswordTooLong);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.auth.errorPasswordMismatch);
      return;
    }

    setPending(true);
    setError(null);
    try {
      await resetPassword({
        email: emailValue,
        code,
        newPassword: password,
      });
      setCode("");
      setPassword("");
      setConfirmPassword("");
      setDone(true);
    } catch (caught) {
      if (caught instanceof AuthApiError) {
        setError(
          translateAuthError(caught.code, t.auth) ?? t.auth.errorGeneric,
        );
      } else {
        setError(t.auth.errorNetwork);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.page}>
      <TopBar />
      <main className={`shell ${styles.main}`}>
        <header className={styles.head}>
          <h1
            className={`${styles.title} ${locale === "en" ? styles.titleEnglish : ""}`}
          >
            {t.auth.resetTitle}
          </h1>
          <p className={styles.subtitle}>{t.auth.resetSubtitle}</p>
          <Link href="/login" className={styles.back}>
            {t.auth.toLogin}
          </Link>
        </header>

        <section className={styles.panel}>
          {done ? (
            <div className={styles.form}>
              <p role="status" className={styles.success}>
                {t.auth.resetSuccess}
              </p>
              <Link href="/login" className={styles.submit}>
                {t.auth.toLogin}
              </Link>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="reset-email">
                  {t.auth.email}
                </label>
                <input
                  id="reset-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  placeholder={t.auth.emailPlaceholder}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="reset-code">
                  {t.auth.codeLabel}
                </label>
                <div className={styles.codeRow}>
                  <input
                    id="reset-code"
                    name="code"
                    type="text"
                    required
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]*"
                    maxLength={6}
                    placeholder={t.auth.codePlaceholder}
                    value={code}
                    onChange={(event) =>
                      setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className={styles.input}
                  />
                  <button
                    type="button"
                    className={styles.codeButton}
                    onClick={handleSendCode}
                    disabled={codeButtonDisabled}
                  >
                    {codeButtonLabel}
                  </button>
                </div>
                {codeSent ? (
                  <p className={styles.hint} role="status">
                    {t.auth.codeSent}
                  </p>
                ) : null}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="reset-password">
                  {t.auth.password}
                </label>
                <input
                  id="reset-password"
                  name="newPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  placeholder={t.auth.passwordPlaceholder}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="reset-password-confirm">
                  {t.auth.confirmPassword}
                </label>
                <input
                  id="reset-password-confirm"
                  name="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  placeholder={t.auth.confirmPasswordPlaceholder}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={styles.input}
                />
              </div>

              {error ? (
                <p role="alert" className={styles.error}>
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={pending}
                className={styles.submit}
              >
                {pending ? t.auth.submitting : t.auth.resetSubmit}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
