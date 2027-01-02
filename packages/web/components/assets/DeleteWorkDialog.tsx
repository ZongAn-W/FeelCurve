"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import {
  AssetApiError,
  deleteWork,
  fetchImpact,
  getAssetErrorKey,
  type DeleteImpact,
} from "@/lib/assets";
import { AssetModal } from "./AssetModal";
import ui from "./asset-ui.module.css";
import styles from "./DeleteWorkDialog.module.css";

export function DeleteWorkDialog({
  work,
  onClose,
  onDeleted,
}: {
  work: { id: string; kind: "preset" | "collection"; title: string } | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
}) {
  const { t } = useLocale();
  const copy = t.assets;
  const [impact, setImpact] = useState<DeleteImpact | null>(null);
  const [understood, setUnderstood] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!work) return;
    setImpact(null);
    setUnderstood(false);
    setError(null);
    setPending(false);
    let active = true;
    fetchImpact(work.id)
      .then((next) => {
        if (active) setImpact(next);
      })
      .catch(() => {
        if (active) setError(copy.errorNetwork);
      });
    return () => {
      active = false;
    };
  }, [work, copy.errorNetwork]);

  async function handleDelete() {
    if (!work || !impact || pending || !understood) return;
    setPending(true);
    setError(null);
    try {
      await deleteWork(work.id, impact.revision);
      onDeleted(work.id);
    } catch (caught) {
      if (caught instanceof AssetApiError) {
        setError(copy[getAssetErrorKey(caught) as keyof typeof copy] as string);
        if (caught.code === "REVISION_CONFLICT") {
          try {
            setImpact(await fetchImpact(work.id));
          } catch {
            // The next attempt will still check the revision on the server.
          }
        }
      } else {
        setError(copy.errorNetwork);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <AssetModal
      open={Boolean(work)}
      size="sm"
      title={
        work?.kind === "collection"
          ? copy.deleteCollectionTitle
          : copy.deletePresetTitle
      }
      description={
        work?.kind === "collection"
          ? copy.deleteCollectionDescription
          : copy.deletePresetDescription
      }
      onClose={onClose}
      busy={pending}
      footer={
        <>
          <button type="button" className={ui.secondary} onClick={onClose} disabled={pending}>
            {copy.cancel}
          </button>
          <button
            type="button"
            className={ui.danger}
            onClick={() => void handleDelete()}
            disabled={pending || !impact || !understood}
          >
            {pending ? copy.deleting : copy.confirmDelete}
          </button>
        </>
      }
    >
      {work ? (
        <>
          <p className={styles.workTitle}>{work.title}</p>
          {!impact && !error ? (
            <p className={styles.loading} role="status">
              {copy.loading}
            </p>
          ) : null}
          {impact && work.kind === "preset" ? (
            impact.affectedCollections.length > 0 ? (
              <div className={styles.impact}>
                <p>{copy.deleteImpactIntro}</p>
                <ul>
                  {impact.affectedCollections.map((collection) => (
                    <li key={collection.id}>
                      <span>{collection.title}</span>
                      <span className={ui.pill}>
                        {copy.itemCount.replace("{count}", String(collection.entries))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className={ui.notice}>{copy.deleteImpactNone}</p>
            )
          ) : null}
          <label className={`${ui.check} ${styles.confirm}`}>
            <input
              type="checkbox"
              checked={understood}
              onChange={(event) => setUnderstood(event.target.checked)}
              disabled={pending}
            />
            <span>{copy.deleteUnderstand}</span>
          </label>
          {error ? (
            <p className={`${ui.error} ${styles.error}`} role="alert">
              {error}
            </p>
          ) : null}
        </>
      ) : null}
    </AssetModal>
  );
}
