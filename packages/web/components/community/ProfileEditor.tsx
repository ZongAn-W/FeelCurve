"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { useAssetsFeature } from "@/components/assets/AssetsFeatureProvider";
import { AssetsStateView } from "@/components/assets/AssetsStateView";
import {
  closeMyProfile,
  CommunityApiError,
  COVER_KEYS,
  errorMessageKey,
  fetchMyProfile,
  fetchProfileImpact,
  reopenMyProfile,
  saveMyProfile,
  type CoverKey,
  type MyProfile,
  type ProfileImpact,
} from "@/lib/community";
import { Modal } from "./Modal";
import { coverClass, formatDate } from "./CommunityBits";
import styles from "./community.module.css";

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function coverLabel(key: CoverKey, t: ReturnType<typeof useLocale>["t"]): string {
  switch (key) {
    case "aurora":
      return t.community.coverAurora;
    case "dune":
      return t.community.coverDune;
    case "grid":
      return t.community.coverGrid;
    case "ink":
      return t.community.coverInk;
    default:
      return t.community.coverNone;
  }
}

export function ProfileEditor() {
  const { locale, t } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const feature = useAssetsFeature();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [coverKey, setCoverKey] = useState<CoverKey>("aurora");
  const [githubUrl, setGithubUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [useAccountAvatar, setUseAccountAvatar] = useState(false);
  const [revision, setRevision] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [impact, setImpact] = useState<ProfileImpact | null>(null);
  const [impactLoading, setImpactLoading] = useState(false);
  const [impactError, setImpactError] = useState<string | null>(null);
  const [impactAttempt, setImpactAttempt] = useState(0);
  const [closeChecked, setCloseChecked] = useState(false);
  const [closing, setClosing] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reopening, setReopening] = useState(false);

  useEffect(() => {
    if (authLoading || feature.loading || !user || !feature.sharing) return;
    let active = true;
    setLoaded(false);
    setLoadError(null);
    fetchMyProfile()
      .then((result) => {
        if (!active) return;
        const next = result.profile;
        setProfile(next);
        if (next) {
          setHandle(next.handle);
          setDisplayName(next.displayName ?? "");
          setBio(next.bio);
          setCoverKey(next.coverKey);
          setGithubUrl(next.githubUrl ?? "");
          setWebsiteUrl(next.websiteUrl ?? "");
          setUseAccountAvatar(next.useAccountAvatar);
          setRevision(next.revision);
        }
        setLoaded(true);
      })
      .catch((caught) => {
        if (!active) return;
        const key = errorMessageKey(caught) as keyof typeof t.community;
        setLoadError(t.community[key] ?? t.community.errorNetwork);
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [authLoading, feature.loading, feature.sharing, user, attempt, t.community]);

  useEffect(() => {
    if (!closeOpen) return;
    let active = true;
    setImpact(null);
    setImpactLoading(true);
    setImpactError(null);
    fetchProfileImpact()
      .then((result) => {
        if (active) setImpact(result);
      })
      .catch((caught) => {
        if (!active) return;
        const key = errorMessageKey(caught) as keyof typeof t.community;
        setImpactError(t.community[key] ?? t.community.errorGeneric);
      })
      .finally(() => {
        if (active) setImpactLoading(false);
      });
    return () => {
      active = false;
    };
  }, [closeOpen, impactAttempt, t.community]);

  const previewHandle = (profile?.handle ?? handle).trim().replace(/^@+/, "").toLowerCase();
  const previewName = displayName.trim() || (previewHandle ? `@${previewHandle}` : `@${t.community.handleLabel.toLowerCase()}`);
  const previewInitial = (displayName.trim() || previewHandle || "F").slice(0, 1).toUpperCase();
  const previewAvatar =
    useAccountAvatar && profile?.accountAvatarUrl ? profile.accountAvatarUrl : null;
  const profileActive = profile?.status === "active";
  const profileClosed = profile?.status === "closed";

  const previewLinks = useMemo(() => {
    const items: Array<{ kind: string; url: string }> = [];
    if (websiteUrl.trim()) {
      items.push({
        kind: t.community.profileWebsite,
        url: websiteUrl.trim(),
      });
    }
    if (githubUrl.trim()) {
      items.push({
        kind: t.community.profileGithub,
        url: githubUrl.trim(),
      });
    }
    return items;
  }, [githubUrl, websiteUrl, t.community.profileGithub, t.community.profileWebsite]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError(null);
    setNotice(null);
    setConflict(false);
    const cleanHandle = handle.trim().replace(/^@+/, "").toLowerCase();
    if (!profile && !cleanHandle) {
      setError(t.community.errorHandleRequired);
      return;
    }
    if (displayName.trim().length > 40) {
      setError(t.community.errorNameTooLong);
      return;
    }
    if (bio.trim().length > 240) {
      setError(t.community.errorBioTooLong);
      return;
    }
    if (profile && !profileActive && !profileClosed) {
      setError(t.community.errorGeneric);
      return;
    }
    setSaving(true);
    try {
      const body = profile
        ? {
            displayName: displayName.trim() || null,
            bio: bio.trim(),
            coverKey,
            githubUrl: githubUrl.trim() || null,
            websiteUrl: websiteUrl.trim() || null,
            useAccountAvatar,
            expectedRevision: revision ?? profile.revision,
          }
        : {
            handle: cleanHandle,
            displayName: displayName.trim() || null,
            bio: bio.trim(),
            coverKey,
            githubUrl: githubUrl.trim() || null,
            websiteUrl: websiteUrl.trim() || null,
            useAccountAvatar,
          };
      const result = await saveMyProfile(body);
      const next = result.profile;
      if (next) {
        setProfile(next);
        setRevision(next.revision);
        setHandle(next.handle);
        setDisplayName(next.displayName ?? "");
        setBio(next.bio);
        setCoverKey(next.coverKey);
        setGithubUrl(next.githubUrl ?? "");
        setWebsiteUrl(next.websiteUrl ?? "");
        setUseAccountAvatar(next.useAccountAvatar);
        setNotice(profile ? t.community.savedNotice : t.community.createdNotice);
      }
    } catch (caught) {
      if (caught instanceof CommunityApiError && caught.code === "REVISION_CONFLICT") {
        setConflict(true);
        setError(t.community.conflict);
      } else {
        const key = errorMessageKey(caught) as keyof typeof t.community;
        setError(t.community[key] ?? t.community.errorGeneric);
      }
    } finally {
      setSaving(false);
    }
  }

  async function confirmClose() {
    if (!profile || !closeChecked || closing || !impact) return;
    setClosing(true);
    setError(null);
    setNotice(null);
    try {
      const result = await closeMyProfile(revision ?? profile.revision);
      if (result.profile) {
        setProfile(result.profile);
        setRevision(result.profile.revision);
      }
      setCloseOpen(false);
      setCloseChecked(false);
      setNotice(t.community.closedNotice);
    } catch (caught) {
      const key = errorMessageKey(caught) as keyof typeof t.community;
      setError(t.community[key] ?? t.community.errorGeneric);
      if (caught instanceof CommunityApiError && caught.code === "REVISION_CONFLICT") {
        setConflict(true);
      }
      setCloseOpen(false);
    } finally {
      setClosing(false);
    }
  }

  async function confirmReopen() {
    if (!profile || reopening) return;
    setReopening(true);
    setError(null);
    setNotice(null);
    try {
      const result = await reopenMyProfile(revision ?? profile.revision);
      if (result.profile) {
        setProfile(result.profile);
        setRevision(result.profile.revision);
      }
      setReopenOpen(false);
      setNotice(t.community.reopenedNotice);
    } catch (caught) {
      const key = errorMessageKey(caught) as keyof typeof t.community;
      setError(t.community[key] ?? t.community.errorGeneric);
      if (caught instanceof CommunityApiError && caught.code === "REVISION_CONFLICT") {
        setConflict(true);
      }
      setReopenOpen(false);
    } finally {
      setReopening(false);
    }
  }

  if (authLoading || feature.loading) {
    return (
      <main className={styles.page}>
        <div className={`${styles.shell}`} aria-busy="true">
          <div className={styles.skeleton} style={{ marginTop: 80 }} />
        </div>
      </main>
    );
  }
  if (!feature.sharing) {
    return (
      <main className={styles.page}>
        <div className={styles.centerState}>
          <span className={styles.eyebrow}>FEELCURVE</span>
          <h1>{t.community.errorSharingDisabled}</h1>
          <p>{t.assets.featureOffDescription}</p>
          <div className={styles.centerStateActions}>
            <Link href="/" className={styles.ghostBtn}>
              {t.community.backHome}
            </Link>
          </div>
        </div>
      </main>
    );
  }
  if (!user) return <AssetsStateView kind="login" nextPath="/me/profile" />;
  if (!loaded) {
    return (
      <main className={styles.page}>
        <div className={`${styles.shell}`} aria-busy="true">
          <div className={styles.skeleton} style={{ marginTop: 80 }} />
          <div className={styles.skeleton} style={{ marginTop: 18 }} />
        </div>
      </main>
    );
  }
  if (loadError && !profile) {
    return (
      <main className={styles.page}>
        <div className={styles.centerState}>
          <span className={styles.eyebrow}>FEELCURVE</span>
          <h1>{t.community.profileUnavailableTitle}</h1>
          <p>{loadError}</p>
          <div className={styles.centerStateActions}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => setAttempt((value) => value + 1)}
            >
              {t.community.retry}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <nav className={styles.crumba} aria-label={locale === "zh" ? "面包屑" : "Breadcrumb"}>
          <Link href="/me">{t.assets.space}</Link>
          <span aria-hidden>/</span>
          <span>{t.community.profileSettings}</span>
        </nav>
        <header className={styles.listHero}>
          <div>
            <span className={styles.eyebrow}>{t.community.profileSettings}</span>
            <h1 className={styles.listTitle}>
              {profile ? t.community.existingTitle : t.community.onboardingTitle}
            </h1>
            <p className={styles.listLead}>
              {profile ? t.community.profileWorksHint : t.community.onboardingLead}
            </p>
          </div>
          {profileActive ? (
            <div className={styles.workActions}>
              <Link
                href={`/u/${encodeURIComponent(profile!.handle)}`}
                className={styles.ghostBtn}
                data-open-public-profile
              >
                {t.community.openPublicProfile}
              </Link>
            </div>
          ) : null}
        </header>

        {profileClosed ? (
          <div className={styles.notice} style={{ marginTop: 22 }}>
            <span>
              <strong>{t.community.closedTitle}</strong>
              <span className={styles.hint} style={{ display: "block", marginTop: 4 }}>
                {t.community.closedLead}
              </span>
            </span>
            <span className={`${styles.badge} ${styles.badgeWarn}`}>{t.community.profileClosed}</span>
          </div>
        ) : null}
        {notice ? (
          <div className={styles.notice} role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label={t.community.cancel}>
              ×
            </button>
          </div>
        ) : null}
        {conflict ? (
          <div className={`${styles.notice} ${styles.noticeError}`} role="alert">
            <span>{error ?? t.community.conflict}</span>
            <button
              type="button"
              className={styles.smallBtn}
              onClick={() => {
                setAttempt((value) => value + 1);
                setError(null);
              }}
            >
              {t.community.reload}
            </button>
          </div>
        ) : error ? (
          <div className={`${styles.notice} ${styles.noticeError}`} role="alert">
            <span>{error}</span>
          </div>
        ) : null}

        <div className={styles.editorLayout}>
          <form className={styles.formCard} onSubmit={save} noValidate data-profile-form>
            <h2 className={styles.formSectionTitle}>{t.community.profileBasics}</h2>
            <div className={styles.row2}>
              <label className={styles.field}>
                <span className={styles.label}>{t.community.handleLabel}</span>
                <input
                  className={styles.input}
                  value={handle}
                  onChange={(event) => setHandle(event.target.value)}
                  placeholder={t.community.handlePlaceholder}
                  maxLength={40}
                  disabled={Boolean(profile)}
                  autoComplete="off"
                  spellCheck={false}
                  data-profile-handle-input
                />
                <span className={styles.hint}>
                  {profile ? t.community.handleOnce : t.community.handleHint}
                </span>
              </label>
              <label className={styles.field}>
                <span className={styles.labelRow}>
                  <span className={styles.label}>{t.community.displayNameLabel}</span>
                  <span className={`${styles.hint}`}>
                    {t.community.displayNameCount.replace("{count}", String(displayName.length))}
                  </span>
                </span>
                <input
                  className={styles.input}
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder={t.community.displayNamePlaceholder}
                  maxLength={40}
                  data-profile-display-name
                />
              </label>
            </div>
            <label className={styles.field}>
              <span className={styles.labelRow}>
                <span className={styles.label}>{t.community.bioLabel}</span>
                <span className={styles.hint}>
                  {t.community.charCount.replace("{count}", String(bio.length))}
                </span>
              </span>
              <textarea
                className={styles.textarea}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder={t.community.bioPlaceholder}
                maxLength={240}
                rows={4}
                data-profile-bio
              />
            </label>

            <h2 className={styles.formSectionTitle}>{t.community.coverLabel}</h2>
            <div className={styles.coverPicker} role="group" aria-label={t.community.coverLabel}>
              {COVER_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className={styles.coverOption}
                  aria-pressed={coverKey === key}
                  onClick={() => setCoverKey(key)}
                  data-cover-option={key}
                >
                  <span className={`${styles.coverSwatch} ${coverClass(key)}`} />
                  <span>{coverLabel(key, t)}</span>
                </button>
              ))}
            </div>

            <h2 className={styles.formSectionTitle}>{t.community.profileLinksSection}</h2>
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={useAccountAvatar}
                onChange={(event) => setUseAccountAvatar(event.target.checked)}
                data-profile-use-avatar
              />
              <span>
                {t.community.useAccountAvatar}
                {!profile?.accountAvatarUrl ? (
                  <span className={styles.hint} style={{ display: "block" }}>
                    {t.community.noAccountAvatar}
                  </span>
                ) : null}
              </span>
            </label>
            <div className={styles.row2}>
              <label className={styles.field}>
                <span className={styles.label}>{t.community.githubLabel}</span>
                <input
                  className={styles.input}
                  type="url"
                  inputMode="url"
                  value={githubUrl}
                  onChange={(event) => setGithubUrl(event.target.value)}
                  placeholder={t.community.linkPlaceholder}
                  data-profile-github
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{t.community.websiteLabel}</span>
                <input
                  className={styles.input}
                  type="url"
                  inputMode="url"
                  value={websiteUrl}
                  onChange={(event) => setWebsiteUrl(event.target.value)}
                  placeholder={t.community.linkPlaceholder}
                  data-profile-website
                />
              </label>
            </div>
            <span className={styles.hint}>{t.community.linksHint}</span>

            <div className={styles.inlineActions}>
              <button
                type="submit"
                className={styles.primaryBtn}
                disabled={saving}
                data-profile-save
              >
                {saving ? t.community.savingProfile : t.community.saveProfile}
              </button>
              <Link href="/me" className={styles.ghostBtn}>
                {t.assets.space}
              </Link>
            </div>
          </form>

          <aside className={styles.previewColumn}>
            <div className={styles.previewLabel}>
              <span>{t.community.previewTitle}</span>
              <span className={`${styles.badge} ${profileActive ? styles.badgeSuccess : profileClosed ? styles.badgeWarn : ""}`}>
                {profileActive
                  ? t.community.profileActive
                  : profileClosed
                    ? t.community.profileClosed
                    : t.community.profileNotOpen}
              </span>
            </div>
            <div className={styles.profilePreviewCard} data-profile-preview>
              <div className={`${styles.previewCover} ${coverClass(coverKey)}`}>
                <span className={styles.coverGlyph} aria-hidden>
                  {previewInitial}
                </span>
              </div>
              <div className={styles.previewBody}>
                <div className={styles.previewAvatarRow}>
                  <div className={styles.previewAvatar}>
                    {previewAvatar ? (
                      <img
                        src={previewAvatar}
                        alt=""
                        referrerPolicy="no-referrer"
                        className={styles.avatarImg}
                      />
                    ) : (
                      <span className={styles.avatarInitial} aria-hidden>
                        {previewInitial}
                      </span>
                    )}
                  </div>
                </div>
                <h3 className={styles.previewName}>{previewName}</h3>
                <p className={styles.previewHandle}>@{previewHandle || "handle"}</p>
                <p className={styles.previewBio}>
                  {bio.trim() || t.community.previewEmptyBio}
                </p>
                {previewLinks.length > 0 ? (
                  <div className={styles.profileLinks} style={{ marginTop: 14 }}>
                    {previewLinks.map((link) => (
                      <span key={link.kind} className={styles.linkChip}>
                        <span>{link.kind}</span>
                        <small>{hostOf(link.url) || link.url}</small>
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className={styles.profileMetaRow} style={{ marginTop: 18 }}>
                  <span className={styles.badge}>
                    {t.community.profileWorksCount.replace(
                      "{count}",
                      String(profile?.publicWorkCount ?? 0),
                    )}
                  </span>
                </div>
                {(profile?.publicWorkCount ?? 0) === 0 ? (
                  <p className={styles.panelText} style={{ marginTop: 12 }}>
                    {t.community.previewNoWorks}
                  </p>
                ) : null}
              </div>
            </div>
            <p className={styles.hint}>{t.community.profileWorksHint}</p>
          </aside>
        </div>

        {profile ? (
          <section className={styles.profileDangerZone} aria-label={t.community.profileSettings}>
            {profileActive ? (
              <>
                <h2>{t.community.closeProfile}</h2>
                <p>{t.community.closeRetain}</p>
                <div>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={() => {
                      setCloseChecked(false);
                      setCloseOpen(true);
                      setImpactAttempt((value) => value + 1);
                    }}
                    data-profile-close
                  >
                    {t.community.closeProfile}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>{t.community.closedTitle}</h2>
                <p>{t.community.closedLead}</p>
                <div>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => setReopenOpen(true)}
                    data-profile-reopen
                  >
                    {t.community.reopenProfile}
                  </button>
                </div>
              </>
            )}
          </section>
        ) : null}
      </div>

      {closeOpen && profile ? (
        <Modal
          title={t.community.closeTitle}
          subtitle={t.community.closeLead}
          onClose={() => {
            if (!closing) setCloseOpen(false);
          }}
          testId="profile-close"
        >
          {impactLoading ? (
            <div className={styles.skeleton} aria-busy="true" />
          ) : impact ? (
            <>
              <ul className={styles.impactList}>
                <li>
                  {t.community.closePublicWorks.replace(
                    "{count}",
                    String(impact.publicWorks.length),
                  )}
                  {impact.publicWorks.length > 0 ? (
                    <span className={`${styles.hint} ${styles.muted}`}>
                      {" "}
                      {impact.publicWorks.map((work) => work.title).join(" / ")}
                    </span>
                  ) : null}
                </li>
                <li>
                  {t.community.closeUnlistedWorks.replace(
                    "{count}",
                    String(impact.unlistedWorks.length),
                  )}
                  {impact.unlistedWorks.length > 0 ? (
                    <span className={`${styles.hint} ${styles.muted}`}>
                      {" "}
                      {impact.unlistedWorks.map((work) => work.title).join(" / ")}
                    </span>
                  ) : null}
                </li>
                <li>
                  {t.community.closeShares.replace(
                    "{count}",
                    String(impact.activeShares),
                  )}
                  {impact.shareExpiresAt ? (
                    <span className={`${styles.hint} ${styles.muted}`}>
                      {" "}
                      {formatDate(impact.shareExpiresAt, locale)}
                    </span>
                  ) : null}
                </li>
              </ul>
              <p className={styles.panelText} style={{ marginTop: 0 }}>
                {t.community.closeRetain} {t.community.closeNoAuto}
              </p>
              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={closeChecked}
                  onChange={(event) => setCloseChecked(event.target.checked)}
                  data-profile-close-confirm
                />
                <span>{t.community.closeConfirm}</span>
              </label>
              {error ? (
                <p className={styles.errorText} role="alert">
                  {error}
                </p>
              ) : null}
              <div className={styles.inlineActions}>
                <button
                  type="button"
                  className={styles.dangerBtn}
                  disabled={!closeChecked || closing}
                  onClick={() => void confirmClose()}
                  data-profile-close-submit
                >
                  {closing ? t.community.closing : t.community.confirmClose}
                </button>
                <button
                  type="button"
                  className={styles.ghostBtn}
                  disabled={closing}
                  onClick={() => setCloseOpen(false)}
                >
                  {t.community.cancel}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className={styles.errorText}>{impactError ?? t.community.errorGeneric}</p>
              <div className={styles.inlineActions}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => setImpactAttempt((value) => value + 1)}
                >
                  {t.community.retry}
                </button>
                <button
                  type="button"
                  className={styles.ghostBtn}
                  onClick={() => setCloseOpen(false)}
                >
                  {t.community.cancel}
                </button>
              </div>
            </>
          )}
        </Modal>
      ) : null}

      {reopenOpen && profile ? (
        <Modal
          title={t.community.reopenTitle}
          subtitle={t.community.reopenLead}
          onClose={() => {
            if (!reopening) setReopenOpen(false);
          }}
          testId="profile-reopen"
        >
          <div className={styles.inlineActions}>
            <button
              type="button"
              className={styles.primaryBtn}
              disabled={reopening}
              onClick={() => void confirmReopen()}
              data-profile-reopen-submit
            >
              {reopening ? t.community.reopening : t.community.reopenConfirm}
            </button>
            <button
              type="button"
              className={styles.ghostBtn}
              disabled={reopening}
              onClick={() => setReopenOpen(false)}
            >
              {t.community.cancel}
            </button>
          </div>
        </Modal>
      ) : null}
    </main>
  );
}
