"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import { useAssetsFeature } from "@/components/assets/AssetsFeatureProvider";
import {
  fetchCollection,
  fetchPreset,
  type CollectionWork,
  type PresetWork,
  type WorkDetail,
} from "@/lib/assets";
import {
  CommunityApiError,
  createWorkAppeal,
  createWorkShare,
  errorMessageKey,
  fetchPublishPreview,
  fetchWorkAppeals,
  fetchWorkShares,
  newSubmissionKey,
  publishWork,
  REMIX_LICENSE,
  RESERVED_LICENSE,
  revokeShareEntry,
  revokeWorkShare,
  rotateWorkShare,
  withdrawWork,
  type PublishPreview,
  type ShareList,
  type WorkAppeal,
} from "@/lib/community";
import { Modal } from "./Modal";
import { formatDateTime, SourceChain } from "./CommunityBits";
import styles from "./community.module.css";

type WorkLike = Pick<
  PresetWork | CollectionWork,
  | "id"
  | "kind"
  | "title"
  | "visibility"
  | "revision"
  | "moderation"
  | "moderationReason"
  | "publishedVersionId"
  | "publishedVersionNumber"
  | "hasUnpublishedChanges"
  | "sourceChain"
  | "currentVersion"
>;

type ShareCandidate = { entryKey: string; title: string };

export function WorkCommunityBar({
  work,
  onRefresh,
  dirty = false,
}: {
  work: WorkLike;
  onRefresh: () => Promise<unknown> | unknown;
  dirty?: boolean;
}) {
  const { t } = useLocale();
  const feature = useAssetsFeature();
  const [open, setOpen] = useState(false);
  const moderation = work.moderation ?? "ok";
  const restricted = moderation !== "ok";
  const communityOn = feature.community;
  const sharingOn = feature.sharing;
  const canOpen = communityOn || sharingOn || restricted;

  if (!canOpen || feature.loading) return null;

  const visibilityLabel =
    work.visibility === "public"
      ? t.community.barPublic
      : work.visibility === "unlisted"
        ? t.community.barUnlisted
        : t.community.barPrivate;
  const visibilityClass =
    work.visibility === "public"
      ? styles.badgeSuccess
      : work.visibility === "unlisted"
        ? styles.badgeAccent
        : "";
  const publicPath =
    work.kind === "preset" ? `/p/${encodeURIComponent(work.id)}` : `/c/${encodeURIComponent(work.id)}`;
  const directSource = work.sourceChain?.[0];

  return (
    <>
      <div
        className={`${styles.workBar} ${restricted ? styles.workBarWarn : ""}`}
        data-work-community-bar={work.id}
        data-work-visibility={work.visibility}
        data-work-moderation={moderation}
      >
        <div className={styles.workBarMeta}>
          <span className={`${styles.badge} ${visibilityClass}`}>{visibilityLabel}</span>
          {restricted ? (
            <span className={`${styles.badge} ${styles.badgeDanger}`}>
              {moderation === "frozen"
                ? t.community.barModerationFrozen
                : t.community.barModerationHidden}
            </span>
          ) : null}
          <span className={styles.workBarTitle}>{work.title}</span>
          <span>
            {work.publishedVersionId && work.publishedVersionNumber
              ? t.community.barPublishedVersion.replace(
                  "{version}",
                  String(work.publishedVersionNumber),
                )
              : t.community.barVersion.replace(
                  "{version}",
                  String(work.currentVersion.number),
                )}
          </span>
          {work.hasUnpublishedChanges ? (
            <span className={`${styles.badge} ${styles.badgeWarn}`}>
              {t.community.barUnpublished}
            </span>
          ) : null}
          {directSource ? (
            <span className={`${styles.badge} ${directSource.available ? styles.badgeAccent : ""}`}>
              {directSource.available && directSource.handle
                ? (directSource.kind === "collection"
                    ? t.community.sourceCollection
                    : t.community.sourceFrom
                  )
                    .replace("{handle}", directSource.handle)
                    .replace("{version}", String(directSource.versionNumber ?? 1))
                : t.community.sourceUnavailable}
            </span>
          ) : null}
        </div>
        <div className={styles.workBarActions}>
          {work.visibility === "public" ? (
            <Link href={publicPath} className={styles.ghostBtn} data-work-public-link>
              {t.community.barViewPublic}
            </Link>
          ) : null}
          <button
            type="button"
            className={styles.ghostBtn}
            onClick={() => setOpen(true)}
            data-work-community-open
          >
            {t.community.barOpenManager}
          </button>
        </div>
        <p className={styles.workBarHint}>
          {restricted && work.moderationReason
            ? t.community.barModerationReason.replace("{reason}", work.moderationReason)
            : dirty
              ? t.community.barDirtyHint
              : `${t.community.barVisibilityHint} ${t.community.barSavedHint.replace(
                  "{version}",
                  String(work.currentVersion.number),
                )}`}
        </p>
      </div>
      {open ? (
        <CommunityPanel
          work={work}
          dirty={dirty}
          onRefresh={onRefresh}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function CommunityPanel({
  work,
  dirty,
  onRefresh,
  onClose,
}: {
  work: WorkLike;
  dirty: boolean;
  onRefresh: () => Promise<unknown> | unknown;
  onClose: () => void;
}) {
  const { locale, t } = useLocale();
  const feature = useAssetsFeature();
  const [preview, setPreview] = useState<PublishPreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [shares, setShares] = useState<ShareList | null>(null);
  const [sharesError, setSharesError] = useState<string | null>(null);
  const [appeals, setAppeals] = useState<WorkAppeal[]>([]);
  const [detail, setDetail] = useState<WorkDetail | null>(null);
  const [candidates, setCandidates] = useState<ShareCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [license, setLicense] = useState<string>(RESERVED_LICENSE);
  const [changeNote, setChangeNote] = useState("");
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [withdrawConfirm, setWithdrawConfirm] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [expiry, setExpiry] = useState<1 | 7 | 30>(7);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [creatingShare, setCreatingShare] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [tokenResult, setTokenResult] = useState<{ id: string; path: string } | null>(null);
  const [rotatingId, setRotatingId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokingEntry, setRevokingEntry] = useState<string | null>(null);
  const [appealMessage, setAppealMessage] = useState("");
  const [appealPending, setAppealPending] = useState(false);
  const [appealError, setAppealError] = useState<string | null>(null);
  const [appealNotice, setAppealNotice] = useState<string | null>(null);
  const publishKeyRef = useRef<{ fingerprint: string; key: string } | null>(null);
  const moderation = work.moderation ?? "ok";
  const restricted = moderation !== "ok";

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setPreviewError(null);
      setSharesError(null);
      const previewPromise = fetchPublishPreview(work.id).catch((error: unknown) => {
        if (active) setPreviewError(t.community.panelError);
        void error;
        return null;
      });
      const sharesPromise = fetchWorkShares(work.id).catch((error: unknown) => {
        if (active) {
          const key = errorMessageKey(error) as keyof typeof t.community;
          setSharesError(t.community[key] ?? t.community.errorGeneric);
        }
        return null;
      });
      const appealsPromise = fetchWorkAppeals(work.id)
        .then((result) => result.items)
        .catch(() => [] as WorkAppeal[]);
      const detailPromise =
        work.kind === "preset"
          ? fetchPreset(work.id).catch(() => null)
          : fetchCollection(work.id).catch(() => null);
      const [nextPreview, nextShares, nextAppeals, nextDetail] = await Promise.all([
        previewPromise,
        sharesPromise,
        appealsPromise,
        detailPromise,
      ]);
      let nextCandidates: ShareCandidate[] = [];
      if (nextDetail && nextDetail.kind === "collection") {
        const presetEntries = nextDetail.currentVersion.entries.filter(
          (entry) =>
            entry.available &&
            entry.target.kind === "preset" &&
            Boolean(entry.target.presetId) &&
            Boolean(entry.target.presetVersionId),
        );
        const ids = [...new Set(presetEntries.map((entry) => entry.target.presetId!))];
        const results = await Promise.all(
          ids.map((id) => fetchPreset(id).catch(() => null)),
        );
        const byId = new Map(
          results
            .filter((item): item is PresetWork => Boolean(item))
            .map((item) => [item.id, item]),
        );
        nextCandidates = presetEntries
          .filter((entry) => {
            const target = byId.get(entry.target.presetId!);
            if (!target) return false;
            return !(
              target.visibility === "public" &&
              target.publishedVersionId === entry.target.presetVersionId
            );
          })
          .map((entry) => ({ entryKey: entry.entryKey, title: entry.title }));
      }
      if (!active) return;
      setPreview(nextPreview);
      setShares(nextShares);
      setAppeals(nextAppeals);
      setDetail(nextDetail);
      setCandidates(nextCandidates);
      setSelectedKeys((current) =>
        current.filter((key) => nextCandidates.some((item) => item.entryKey === key)),
      );
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
    // Revision and attempt intentionally trigger a reload after write actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [work.id, work.revision, attempt]);

  useEffect(() => {
    if (!preview) return;
    setLicense(preview.remixAllowed ? REMIX_LICENSE : RESERVED_LICENSE);
    setChangeNote(preview.changeNote ?? "");
    setConfirmPublish(false);
    publishKeyRef.current = null;
    // Only reset when the inspected version changes, not on unrelated reloads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview?.versionId]);

  const entryTitles = useMemo(() => {
    const map = new Map<string, string>();
    if (detail?.kind === "collection") {
      for (const entry of detail.currentVersion.entries) {
        map.set(entry.entryKey, entry.title);
      }
    }
    return map;
  }, [detail]);
  const fullUrl = tokenResult
    ? typeof window !== "undefined"
      ? `${window.location.origin}${tokenResult.path}`
      : tokenResult.path
    : null;
  const openAppeal = appeals.some((appeal) => appeal.status === "open");
  const publicPath =
    work.kind === "preset"
      ? `/p/${encodeURIComponent(work.id)}`
      : `/c/${encodeURIComponent(work.id)}`;
  const publicActive = work.visibility === "public";

  function mapError(caught: unknown): string {
    const key = errorMessageKey(caught) as keyof typeof t.community;
    return t.community[key] ?? t.community.errorGeneric;
  }

  function blockerText(blocker: { code: string; entryKey?: string; position?: number }): string {
    switch (blocker.code) {
      case "PROFILE_REQUIRED":
        return t.community.panelBlockerProfile;
      case "MODERATION_BLOCKED":
        return t.community.panelBlockerModeration;
      case "TARGET_UNAVAILABLE":
        return t.community.panelBlockerTarget;
      case "INVALID_SETTINGS":
        return t.community.panelBlockerSettings;
      case "EMPTY_COLLECTION":
        return t.community.panelBlockerEmpty;
      case "NON_PUBLIC_ENTRIES": {
        const title = blocker.entryKey ? entryTitles.get(blocker.entryKey) : undefined;
        const position =
          blocker.position !== undefined ? String(blocker.position + 1) : "?";
        return title
          ? t.community.panelBlockerEntry
              .replace("{position}", position)
              .replace("{title}", title)
          : t.community.panelBlockerEntryUnknown.replace("{position}", position);
      }
      default:
        return blocker.code;
    }
  }

  async function refreshWork() {
    try {
      await onRefresh();
    } catch {
      // The panel reload below still refreshes the publish and share data.
    }
  }

  async function handlePublish() {
    if (!preview || !confirmPublish || publishing || dirty) return;
    setPublishing(true);
    setPanelError(null);
    setNotice(null);
    const body = {
      versionId: preview.versionId,
      expectedRevision: preview.revision,
      licenseRef: license as typeof REMIX_LICENSE | typeof RESERVED_LICENSE,
      changeNote: changeNote.trim() || undefined,
      confirm: true as const,
    };
    const fingerprint = JSON.stringify(body);
    if (!publishKeyRef.current || publishKeyRef.current.fingerprint !== fingerprint) {
      publishKeyRef.current = { fingerprint, key: newSubmissionKey() };
    }
    try {
      const result = await publishWork(work.id, body, publishKeyRef.current.key);
      publishKeyRef.current = null;
      setNotice(
        t.community.panelPublishNotice.replace(
          "{version}",
          String(result.versionNumber),
        ),
      );
      setConfirmPublish(false);
      setWithdrawConfirm(false);
      await refreshWork();
      setAttempt((value) => value + 1);
    } catch (caught) {
      if (!(caught instanceof CommunityApiError) || caught.status >= 500) {
        publishKeyRef.current = null;
      }
      setPanelError(mapError(caught));
    } finally {
      setPublishing(false);
    }
  }

  async function handleWithdraw() {
    if (!preview || withdrawing) return;
    setWithdrawing(true);
    setPanelError(null);
    setNotice(null);
    try {
      await withdrawWork(work.id, preview.revision);
      setWithdrawConfirm(false);
      setNotice(t.community.panelWithdrawNotice);
      await refreshWork();
      setAttempt((value) => value + 1);
    } catch (caught) {
      setPanelError(mapError(caught));
    } finally {
      setWithdrawing(false);
    }
  }

  async function handleCreateShare() {
    if (!preview || creatingShare || dirty || restricted) return;
    setCreatingShare(true);
    setShareError(null);
    setTokenResult(null);
    try {
      const result = await createWorkShare(work.id, {
        versionId: preview.versionId,
        expiresInDays: expiry,
        ...(work.kind === "collection" ? { entryKeys: selectedKeys } : {}),
      });
      setTokenResult({ id: result.id, path: result.path });
      await refreshWork();
      setAttempt((value) => value + 1);
    } catch (caught) {
      setShareError(mapError(caught));
    } finally {
      setCreatingShare(false);
    }
  }

  async function handleRotate(shareId: string) {
    if (rotatingId) return;
    setRotatingId(shareId);
    setShareError(null);
    setNotice(null);
    try {
      const result = await rotateWorkShare(shareId, { expiresInDays: expiry });
      setTokenResult({ id: result.id, path: result.path });
      setNotice(t.community.panelShareCopyNotice);
      setAttempt((value) => value + 1);
    } catch (caught) {
      setShareError(mapError(caught));
    } finally {
      setRotatingId(null);
    }
  }

  async function handleRevokeShare(shareId: string) {
    if (revokingId) return;
    setRevokingId(shareId);
    setShareError(null);
    setNotice(null);
    try {
      await revokeWorkShare(shareId);
      await refreshWork();
      setAttempt((value) => value + 1);
    } catch (caught) {
      setShareError(mapError(caught));
    } finally {
      setRevokingId(null);
    }
  }

  async function handleRevokeEntry(shareId: string, entryKey: string) {
    if (revokingEntry) return;
    const key = `${shareId}:${entryKey}`;
    setRevokingEntry(key);
    setShareError(null);
    try {
      await revokeShareEntry(shareId, entryKey);
      setAttempt((value) => value + 1);
    } catch (caught) {
      setShareError(mapError(caught));
    } finally {
      setRevokingEntry(null);
    }
  }

  async function handleAppeal() {
    if (appealPending || appealMessage.trim().length < 10) return;
    setAppealPending(true);
    setAppealError(null);
    setAppealNotice(null);
    try {
      await createWorkAppeal(work.id, appealMessage.trim());
      setAppealMessage("");
      setAppealNotice(t.community.panelAppealNotice);
      setAttempt((value) => value + 1);
    } catch (caught) {
      setAppealError(mapError(caught));
    } finally {
      setAppealPending(false);
    }
  }

  function statusLabel(status: WorkAppeal["status"]): string {
    return status === "accepted"
      ? t.community.panelAppealAccepted
      : status === "rejected"
        ? t.community.panelAppealRejected
        : t.community.panelAppealOpen;
  }

  function shareStatusLabel(status: string): string {
    return status === "active"
      ? t.community.panelShareActive
      : status === "expired"
        ? t.community.panelShareExpired
        : t.community.panelShareRevoked;
  }

  const canPublishUi =
    Boolean(preview?.eligible) && confirmPublish && !publishing && !dirty && !restricted;
  const canShareUi =
    feature.sharing &&
    !publicActive &&
    !creatingShare &&
    !dirty &&
    !restricted &&
    !loading;

  return (
    <Modal
      title={t.community.panelTitle}
      subtitle={t.community.panelSubtitle}
      onClose={onClose}
      wide
      testId="work-community"
    >
      {notice ? (
        <div className={styles.notice} role="status" style={{ margin: 0 }}>
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label={t.community.panelClose}>
            ×
          </button>
        </div>
      ) : null}
      {loading ? (
        <div className={styles.skeleton} aria-busy="true" data-panel-loading />
      ) : (
        <>
          {panelError ? (
            <p className={styles.errorText} role="alert">
              {panelError}
            </p>
          ) : null}
          {previewError && !preview ? (
            <div className={styles.sectionCard}>
              <p className={styles.errorText}>{previewError}</p>
              <div>
                <button
                  type="button"
                  className={styles.smallBtn}
                  onClick={() => setAttempt((value) => value + 1)}
                >
                  {t.community.panelRetry}
                </button>
              </div>
            </div>
          ) : null}

          {feature.community && preview ? (
            <section className={styles.sectionCard} data-panel-publish>
              <div className={styles.sectionCardHead}>
                <h3 className={styles.sectionCardTitle}>{t.community.panelPreview}</h3>
                <div className={styles.inlineActions}>
                  {publicActive ? (
                    <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                      {t.community.panelPublished}
                    </span>
                  ) : null}
                  {publicActive ? (
                    <Link href={publicPath} className={`${styles.smallBtn}`}>
                      {t.community.panelOpenPublic}
                    </Link>
                  ) : null}
                </div>
              </div>
              <div className={styles.workBarMeta}>
                <strong>{preview.title}</strong>
                <span className={`${styles.badge}`}>
                  {t.community.versionLabel.replace("{version}", String(preview.versionNumber))}
                </span>
                <span className={`${styles.badge}`}>
                  {preview.kind === "preset"
                    ? t.community.kindPreset
                    : t.community.kindCollection}
                </span>
                {preview.profileHandle ? (
                  <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                    @{preview.profileHandle}
                  </span>
                ) : null}
              </div>
              {work.sourceChain && work.sourceChain.length > 0 ? (
                <SourceChain chain={work.sourceChain} />
              ) : null}
              {preview.blockers.length > 0 ? (
                <ul className={styles.blockerList} data-publish-blockers>
                  {preview.blockers.map((blocker, index) => (
                    <li
                      key={`${blocker.code}-${blocker.entryKey ?? index}`}
                      className={styles.blockerItem}
                    >
                      <span>{blockerText(blocker)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.successText}>{t.community.panelEligible}</p>
              )}
              {preview.blockers.some((item) => item.code === "PROFILE_REQUIRED") ? (
                <div className={styles.inlineActions}>
                  <Link href="/me/profile" className={styles.smallBtn}>
                    {t.community.panelBlockerProfileAction}
                  </Link>
                </div>
              ) : null}
              {dirty ? <p className={styles.hint}>{t.community.barDirtyHint}</p> : null}
              {publicActive ? (
                <p className={styles.hint}>{t.community.panelPublicNotice}</p>
              ) : null}
              <hr className={styles.divider} />
              <fieldset className={styles.field} style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className={styles.label} style={{ marginBottom: 8 }}>
                  {t.community.panelLicenseTitle}
                </legend>
                <div style={{ display: "grid", gap: 8 }}>
                  <label className={styles.radioCard}>
                    <input
                      type="radio"
                      name={`license-${work.id}`}
                      value={RESERVED_LICENSE}
                      checked={license === RESERVED_LICENSE}
                      onChange={() => setLicense(RESERVED_LICENSE)}
                    />
                    <span>
                      <strong>{t.community.panelLicenseReserved}</strong>
                      <small>{t.community.panelLicenseReservedHint}</small>
                    </span>
                  </label>
                  <label className={styles.radioCard}>
                    <input
                      type="radio"
                      name={`license-${work.id}`}
                      value={REMIX_LICENSE}
                      checked={license === REMIX_LICENSE}
                      onChange={() => setLicense(REMIX_LICENSE)}
                      data-license-remix
                    />
                    <span>
                      <strong>{t.community.panelLicenseRemix}</strong>
                      <small>{t.community.panelLicenseRemixHint}</small>
                    </span>
                  </label>
                </div>
              </fieldset>
              {preview.hasSource ? (
                <label className={styles.field}>
                  <span className={styles.label}>{t.community.panelChangeNote}</span>
                  <textarea
                    className={styles.textarea}
                    rows={2}
                    maxLength={240}
                    value={changeNote}
                    onChange={(event) => setChangeNote(event.target.value)}
                    placeholder={t.community.panelChangeNotePlaceholder}
                    data-publish-change-note
                  />
                  <span className={styles.hint}>{t.community.panelChangeNoteHint}</span>
                </label>
              ) : null}
              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={confirmPublish}
                  onChange={(event) => setConfirmPublish(event.target.checked)}
                  data-publish-confirm
                />
                <span>{t.community.panelConfirm}</span>
              </label>
              <div className={styles.inlineActions}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  disabled={!canPublishUi}
                  onClick={() => void handlePublish()}
                  data-publish-submit
                >
                  {publishing
                    ? t.community.panelPublishing
                    : publicActive
                      ? t.community.panelRepublish
                      : t.community.panelPublish}
                </button>
                {publicActive ? (
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={() => setWithdrawConfirm(true)}
                    disabled={withdrawing || dirty}
                    data-withdraw-open
                  >
                    {t.community.panelWithdraw}
                  </button>
                ) : null}
              </div>
              {withdrawConfirm ? (
                <div className={styles.tokenBox} role="group" aria-label={t.community.panelWithdrawTitle}>
                  <strong>{t.community.panelWithdrawTitle}</strong>
                  <p className={styles.panelText} style={{ margin: 0 }}>
                    {t.community.panelWithdrawLead}
                  </p>
                  <div className={styles.inlineActions}>
                    <button
                      type="button"
                      className={styles.dangerBtn}
                      onClick={() => void handleWithdraw()}
                      disabled={withdrawing}
                      data-withdraw-submit
                    >
                      {withdrawing ? t.community.panelWithdrawing : t.community.panelConfirmWithdraw}
                    </button>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() => setWithdrawConfirm(false)}
                      disabled={withdrawing}
                    >
                      {t.community.cancel}
                    </button>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          {restricted || appeals.length > 0 ? (
            <section className={styles.sectionCard} data-panel-appeals>
              <div className={styles.sectionCardHead}>
                <h3 className={styles.sectionCardTitle}>{t.community.panelAppealTitle}</h3>
                {restricted ? (
                  <span className={`${styles.badge} ${styles.badgeDanger}`}>
                    {moderation === "frozen"
                      ? t.community.barModerationFrozen
                      : t.community.barModerationHidden}
                  </span>
                ) : null}
              </div>
              {restricted ? (
                <>
                  <p className={styles.panelText} style={{ marginTop: 0 }}>
                    {t.community.panelAppealLead}
                  </p>
                  {work.moderationReason ? (
                    <p className={`${styles.hint}`}>
                      {t.community.barModerationReason.replace(
                        "{reason}",
                        work.moderationReason,
                      )}
                    </p>
                  ) : null}
                  {!openAppeal ? (
                    <>
                      <label className={styles.field}>
                        <span className={styles.label}>{t.community.panelAppealPlaceholder}</span>
                        <textarea
                          className={styles.textarea}
                          rows={3}
                          maxLength={2000}
                          value={appealMessage}
                          onChange={(event) => setAppealMessage(event.target.value)}
                          placeholder={t.community.panelAppealPlaceholder}
                          data-appeal-message
                        />
                      </label>
                      {appealError ? (
                        <p className={styles.errorText} role="alert">
                          {appealError}
                        </p>
                      ) : null}
                      <div className={styles.inlineActions}>
                        <button
                          type="button"
                          className={styles.ghostBtn}
                          disabled={appealPending || appealMessage.trim().length < 10}
                          onClick={() => void handleAppeal()}
                          data-appeal-submit
                        >
                          {appealPending
                            ? t.community.panelAppealSubmitting
                            : t.community.panelAppealSubmit}
                        </button>
                      </div>
                    </>
                  ) : null}
                </>
              ) : null}
              {appealNotice ? (
                <p className={styles.successText} role="status">
                  {appealNotice}
                </p>
              ) : null}
              {appeals.length > 0 ? (
                <div>
                  <h4 className={styles.label}>{t.community.panelAppealHistory}</h4>
                  <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                    {appeals.map((appeal) => (
                      <div key={appeal.id} className={styles.shareItem}>
                        <div className={styles.shareHead}>
                          <strong className={styles.small}>{appeal.message}</strong>
                          <span
                            className={`${styles.badge} ${
                              appeal.status === "accepted"
                                ? styles.badgeSuccess
                                : appeal.status === "rejected"
                                  ? styles.badgeDanger
                                  : styles.badgeWarn
                            }`}
                          >
                            {statusLabel(appeal.status)}
                          </span>
                        </div>
                        <span className={styles.hint}>
                          {formatDateTime(appeal.createdAt, locale)}
                        </span>
                        {appeal.resolutionNote ? (
                          <span className={`${styles.hint}`}>
                            {t.community.panelAppealNote.replace(
                              "{note}",
                              appeal.resolutionNote,
                            )}
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          {feature.sharing ? (
            <section className={styles.sectionCard} data-panel-share>
              <div className={styles.sectionCardHead}>
                <h3 className={styles.sectionCardTitle}>{t.community.panelShareTitle}</h3>
                {shares ? (
                  <span className={`${styles.badge} ${styles.badgeAccent}`}>
                    {shares.visibility === "unlisted"
                      ? t.community.barUnlisted
                      : shares.visibility === "public"
                        ? t.community.barPublic
                        : t.community.barPrivate}
                  </span>
                ) : null}
              </div>
              <p className={styles.panelText} style={{ marginTop: 0 }}>
                {t.community.panelShareLead}
              </p>
              {tokenResult && fullUrl ? (
                <div className={styles.tokenBox} data-share-token-box>
                  <strong>{t.community.panelShareTokenTitle}</strong>
                  <p className={styles.hint}>{t.community.panelShareTokenHint}</p>
                  <code className={styles.tokenCode} data-share-link>
                    {fullUrl}
                  </code>
                  <div className={styles.inlineActions}>
                    <CopyLinkButton url={fullUrl} />
                  </div>
                </div>
              ) : null}
              {publicActive ? (
                <p className={styles.hint}>{t.community.panelSharePublicBlocked}</p>
              ) : (
                <>
                  <div className={styles.row2}>
                    <label className={styles.field}>
                      <span className={styles.label}>{t.community.panelShareExpiry}</span>
                      <select
                        className={styles.select}
                        value={expiry}
                        onChange={(event) =>
                          setExpiry(Number(event.target.value) as 1 | 7 | 30)
                        }
                        data-share-expiry
                      >
                        <option value={1}>{t.community.panelDays1}</option>
                        <option value={7}>{t.community.panelDays7}</option>
                        <option value={30}>{t.community.panelDays30}</option>
                      </select>
                    </label>
                    <div className={styles.field}>
                      <span className={styles.label}>{t.community.panelShareVersion}</span>
                      <span className={`${styles.badge}`}>
                        {t.community.panelShareVersionLabel.replace(
                          "{version}",
                          String(preview?.versionNumber ?? work.currentVersion.number),
                        )}
                      </span>
                    </div>
                  </div>
                  {work.kind === "collection" && candidates.length > 0 ? (
                    <div className={styles.field}>
                      <span className={styles.label}>{t.community.panelShareInclude}</span>
                      <span className={styles.hint}>{t.community.panelShareIncludeHint}</span>
                      <div style={{ display: "grid", gap: 7, marginTop: 4 }}>
                        {candidates.map((candidate) => (
                          <label key={candidate.entryKey} className={styles.checkboxRow}>
                            <input
                              type="checkbox"
                              checked={selectedKeys.includes(candidate.entryKey)}
                              onChange={(event) =>
                                setSelectedKeys((current) =>
                                  event.target.checked
                                    ? [...new Set([...current, candidate.entryKey])]
                                    : current.filter((key) => key !== candidate.entryKey),
                                )
                              }
                              data-share-entry={candidate.entryKey}
                            />
                            <span>{candidate.title}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ) : work.kind === "collection" ? (
                    <p className={styles.hint}>{t.community.panelShareNoPrivate}</p>
                  ) : null}
                  {shareError ? (
                    <p className={styles.errorText} role="alert">
                      {shareError}
                    </p>
                  ) : null}
                  <div className={styles.inlineActions}>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      disabled={!canShareUi}
                      onClick={() => void handleCreateShare()}
                      data-share-create
                    >
                      {creatingShare
                        ? t.community.panelShareCreating
                        : t.community.panelShareCreate}
                    </button>
                  </div>
                </>
              )}
              {sharesError ? (
                <p className={styles.errorText} role="alert">
                  {sharesError}
                </p>
              ) : null}
              <hr className={styles.divider} />
              <h4 className={styles.label}>{t.community.panelShareList}</h4>
              {shares?.items.length ? (
                <div style={{ display: "grid", gap: 9 }}>
                  {shares.items.map((share) => (
                    <div key={share.id} className={styles.shareItem} data-share-item={share.id}>
                      <div className={styles.shareHead}>
                        <div className={styles.inlineActions}>
                          <strong className={styles.small}>
                            {t.community.versionLabel.replace(
                              "{version}",
                              String(share.versionNumber),
                            )}
                          </strong>
                          <span
                            className={`${styles.badge} ${
                              share.status === "active"
                                ? styles.badgeSuccess
                                : share.status === "expired"
                                  ? styles.badgeWarn
                                  : ""
                            }`}
                          >
                            {shareStatusLabel(share.status)}
                          </span>
                        </div>
                        {share.status !== "revoked" ? (
                          <div className={styles.shareActions}>
                            <button
                              type="button"
                              className={styles.smallBtn}
                              onClick={() => void handleRotate(share.id)}
                              disabled={rotatingId === share.id}
                              data-share-rotate={share.id}
                            >
                              {rotatingId === share.id
                                ? t.community.panelShareRotating
                                : t.community.panelShareRotate}
                            </button>
                            <button
                              type="button"
                              className={styles.smallBtn}
                              onClick={() => void handleRevokeShare(share.id)}
                              disabled={revokingId === share.id}
                              data-share-revoke={share.id}
                            >
                              {t.community.panelShareRevoke}
                            </button>
                          </div>
                        ) : null}
                      </div>
                      <div className={styles.shareMeta}>
                        <span>
                          {t.community.panelShareCreatedAt.replace(
                            "{date}",
                            formatDateTime(share.createdAt, locale),
                          )}
                        </span>
                        <span>
                          {t.community.panelShareExpiresAt.replace(
                            "{date}",
                            formatDateTime(share.expiresAt, locale),
                          )}
                        </span>
                        {share.revokedAt ? (
                          <span>
                            {t.community.panelShareRevoked}{" "}
                            {formatDateTime(share.revokedAt, locale)}
                          </span>
                        ) : null}
                      </div>
                      {share.approvedEntries.length > 0 ? (
                        <div>
                          <span className={styles.hint}>
                            {t.community.panelShareApproved}
                          </span>
                          <div style={{ display: "grid", gap: 5, marginTop: 5 }}>
                            {share.approvedEntries.map((entry) => (
                              <div key={entry.entryKey} className={styles.shareEntryRow}>
                                <span>{entryTitles.get(entry.entryKey) ?? entry.entryKey}</span>
                                <button
                                  type="button"
                                  className={styles.smallBtn}
                                  onClick={() =>
                                    void handleRevokeEntry(share.id, entry.entryKey)
                                  }
                                  disabled={revokingEntry === `${share.id}:${entry.entryKey}`}
                                  data-share-revoke-entry={entry.entryKey}
                                >
                                  {t.community.panelShareRevokeEntry}
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {share.revokedEntries.length > 0 ? (
                        <span className={styles.hint}>
                          {t.community.panelShareEntryRevoked}:{" "}
                          {share.revokedEntries
                            .map((entry) => entryTitles.get(entry.entryKey) ?? entry.entryKey)
                            .join(" / ")}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.hint}>{t.community.panelShareEmpty}</p>
              )}
            </section>
          ) : null}
        </>
      )}
    </Modal>
  );
}

function CopyLinkButton({ url }: { url: string }) {
  const { locale, t } = useLocale();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      className={styles.smallBtn}
      data-share-copy
      data-copy-status={status}
      onClick={async () => {
        try {
          const { writeTextToClipboard } = await import("@/lib/clipboard");
          const ok = await writeTextToClipboard(url);
          setStatus(ok ? "copied" : "failed");
        } catch {
          setStatus("failed");
        }
      }}
    >
      {status === "copied"
        ? t.community.panelShareCopied
        : status === "failed"
          ? locale === "zh"
            ? "复制失败，请手动选择"
            : "Copy failed. Select it manually."
          : t.community.panelShareCopy}
    </button>
  );
}
