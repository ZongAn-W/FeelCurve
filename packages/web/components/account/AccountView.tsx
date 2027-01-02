"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { useAssetsFeature } from "@/components/assets/AssetsFeatureProvider";
import { SiteFooter } from "@/components/site/SiteFooter";
import { AuthApiError, githubLinkUrl, updatePassword } from "@/lib/auth";
import type { Dictionary } from "@/lib/i18n";
import { accountFeedbackText, type AccountFeedback } from "./accountFeedback";
import { DeleteAccountCard } from "./DeleteAccountCard";
import { EmailCard } from "./EmailCard";
import { ProfileCard } from "./ProfileCard";
import { SessionsCard } from "./SessionsCard";
import styles from "./AccountView.module.css";

type AccountViewProps = {
  initialStatus?: string;
  initialError?: string;
};

const CALLBACK_ERROR_KEY_BY_CODE: Record<string, keyof Dictionary["auth"]> = {
  github_linked: "errorGithubLinked",
  github_already_linked: "errorGithubAlreadyLinked",
  github_config: "errorGithubConfig",
  github_denied: "errorGithubDenied",
  github_state: "errorGithubState",
  github_email: "errorGithubEmail",
  github_failed: "errorGithubFailed",
};

function callbackErrorText(
  code: string | undefined,
  auth: Dictionary["auth"],
): string | null {
  if (!code) {
    return null;
  }
  const key = CALLBACK_ERROR_KEY_BY_CODE[code];
  return key ? auth[key] : auth.errorGeneric;
}

export function AccountView({
  initialStatus,
  initialError,
}: AccountViewProps) {
  const { t } = useLocale();
  const { sharing } = useAssetsFeature();
  const { user, loading, refresh } = useAuth();
  const copy = t.account;
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState<AccountFeedback | null>(null);
  const [pending, setPending] = useState(false);
  const [justDeleted, setJustDeleted] = useState(false);
  const fieldPrefix = useId();

  const currentId = fieldPrefix + "-current";
  const newId = fieldPrefix + "-new";
  const confirmId = fieldPrefix + "-confirm";

  useEffect(() => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFeedback(null);
    setPending(false);
  }, [user?.id]);

  useEffect(() => {
    if (user) setJustDeleted(false);
  }, [user]);

  const callbackError = callbackErrorText(initialError, t.auth);
  const callbackSuccess =
    user && initialStatus === "github_linked"
      ? copy.githubLinkedSuccess
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || pending) {
      return;
    }

    if (user.hasPassword && currentPassword.length === 0) {
      setFeedback({ kind: "error", code: "CURRENT_PASSWORD_REQUIRED" });
      return;
    }
    if (newPassword.length < 12) {
      setFeedback({ kind: "error", code: "WEAK_PASSWORD" });
      return;
    }
    if (newPassword.length > 72) {
      setFeedback({ kind: "error", code: "PASSWORD_TOO_LONG" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ kind: "error", code: "PASSWORD_MISMATCH" });
      return;
    }

    setPending(true);
    setFeedback(null);
    const hadPassword = user.hasPassword;

    try {
      await updatePassword({
        ...(hadPassword ? { currentPassword } : {}),
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        kind: "success",
        code: hadPassword ? "PASSWORD_CHANGED" : "PASSWORD_SET",
      });
      await refresh();
    } catch (caught) {
      if (caught instanceof AuthApiError) {
        if (caught.code === "INVALID_CURRENT_PASSWORD") {
          setFeedback({ kind: "error", code: "INVALID_CURRENT_PASSWORD" });
        } else if (caught.status === 401) {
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
    <div className={styles.page}>
      <main className={`shell ${styles.main}`}>
        <header className={styles.head}>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </header>

        {loading ? (
          <section className={styles.state} aria-busy="true" role="status">
            <p>{copy.loading}</p>
          </section>
        ) : !user ? (
          <>
            {justDeleted ? (
              <p
                className={`${styles.success} ${styles.stateBanner}`}
                role="status"
              >
                {copy.deleted}
              </p>
            ) : null}
            <section className={styles.state}>
              <h2>{copy.loginTitle}</h2>
              <p>{copy.loginDescription}</p>
              <Link href="/login?next=%2Faccount" className={styles.primary}>
                {copy.login}
              </Link>
            </section>
          </>
        ) : (
          <div className={styles.content}>
            {callbackSuccess ? (
              <p className={styles.success} role="status">
                {callbackSuccess}
              </p>
            ) : null}
            {callbackError ? (
              <p className={styles.error} role="alert">
                {callbackError}
              </p>
            ) : null}

            <section className={styles.identity} aria-label={t.auth.account}>
              <div className={styles.avatar} aria-hidden>
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  (user.name?.trim() || user.email).slice(0, 1).toUpperCase()
                )}
              </div>
              <div className={styles.identityText}>
                <p className={styles.identityName}>
                  {user.name?.trim() || user.email}
                </p>
                <p className={styles.identityEmail}>{user.email}</p>
              </div>
            </section>

            {sharing ? (
              <section className={styles.card} aria-labelledby="account-profile-title" data-account-profile-link>
                <div className={styles.cardHead}>
                  <div>
                    <h2 id="account-profile-title" className={styles.cardTitle}>
                      {t.community.profileEntry}
                    </h2>
                    <p className={styles.cardDescription}>{t.community.profileEntryHint}</p>
                  </div>
                </div>
                <div className={styles.cardActions}>
                  <Link href="/me/profile" className={styles.profileLink}>
                    {t.community.manageProfile}
                  </Link>
                </div>
              </section>
            ) : null}

            <ProfileCard />

            <section className={styles.card} aria-labelledby="account-github-title">
              <div className={styles.cardHead}>
                <div>
                  <h2 id="account-github-title" className={styles.cardTitle}>
                    {copy.githubTitle}
                  </h2>
                  <p className={styles.cardDescription}>
                    {user.github
                      ? copy.githubLinkedDescription
                      : copy.githubUnlinkedDescription}
                  </p>
                </div>
                <span
                  className={
                    user.github ? styles.badgeLinked : styles.badgeUnlinked
                  }
                >
                  {user.github ? copy.githubLinked : copy.githubUnlinked}
                </span>
              </div>
              {!user.github ? (
                <a href={githubLinkUrl("/account")} className={styles.github}>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    aria-hidden
                  >
                    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                  </svg>
                  {copy.githubLink}
                </a>
              ) : null}
            </section>

            <section className={styles.card} aria-labelledby="account-password-title">
              <div className={styles.cardHead}>
                <div>
                  <h2 id="account-password-title" className={styles.cardTitle}>
                    {user.hasPassword
                      ? copy.passwordTitleChange
                      : copy.passwordTitleSet}
                  </h2>
                  <p className={styles.cardDescription}>
                    {user.hasPassword
                      ? copy.passwordDescriptionChange
                      : copy.passwordDescriptionSet}
                  </p>
                </div>
              </div>

              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {user.hasPassword ? (
                  <div className={styles.field}>
                    <label className={styles.label} htmlFor={currentId}>
                      {copy.currentPassword}
                    </label>
                    <input
                      id={currentId}
                      className={styles.input}
                      type="password"
                      autoComplete="current-password"
                      maxLength={200}
                      placeholder={copy.currentPasswordPlaceholder}
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                    />
                  </div>
                ) : null}

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={newId}>
                    {copy.newPassword}
                  </label>
                  <input
                    id={newId}
                    className={styles.input}
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={72}
                    placeholder={copy.newPasswordPlaceholder}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={confirmId}>
                    {copy.confirmPassword}
                  </label>
                  <input
                    id={confirmId}
                    className={styles.input}
                    type="password"
                    autoComplete="new-password"
                    maxLength={72}
                    placeholder={copy.confirmPasswordPlaceholder}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                </div>

                {feedback && feedback.kind === "error" ? (
                  <p className={styles.error} role="alert">
                    {accountFeedbackText(feedback.code, copy, t.auth)}
                  </p>
                ) : null}
                {feedback && feedback.kind === "success" ? (
                  <p className={styles.success} role="status">
                    {accountFeedbackText(feedback.code, copy, t.auth)}
                  </p>
                ) : null}

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={pending}
                >
                  {pending
                    ? copy.submitting
                    : user.hasPassword
                      ? copy.submitChange
                      : copy.submitSet}
                </button>
              </form>
            </section>

            <EmailCard />
            <SessionsCard />
            <DeleteAccountCard onDeleted={() => setJustDeleted(true)} />
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
