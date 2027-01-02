"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale } from "@/components/providers/Providers";
import {
  AssetApiError,
  createCollection,
  fetchCollection,
  fetchWorks,
  getAssetErrorKey,
  newAssetSubmissionKey,
  saveCollectionVersion,
  type CollectionEntryInput,
  type WorkSummary,
} from "@/lib/assets";
import { AssetModal } from "./AssetModal";
import ui from "./asset-ui.module.css";
import styles from "./BatchAddDialog.module.css";

export function BatchAddDialog({
  open,
  slugs,
  onClose,
  onAdded,
}: {
  open: boolean;
  slugs: string[];
  onClose: () => void;
  onAdded: (added: number, skipped: number) => void;
}) {
  const { t } = useLocale();
  const copy = t.assets;
  const [collections, setCollections] = useState<WorkSummary[] | null>(null);
  const [collectionId, setCollectionId] = useState("__new__");
  const [newTitle, setNewTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const keyRef = useRef<{ fingerprint: string; key: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setCollectionId("__new__");
    setNewTitle("");
    setError(null);
    setPending(false);
    setCollections(null);
    keyRef.current = null;
    let active = true;
    (async () => {
      const all: WorkSummary[] = [];
      let cursor: string | null = null;
      for (let page = 0; page < 6; page += 1) {
        const result = await fetchWorks("collection", cursor, 50);
        all.push(...result.items);
        cursor = result.nextCursor;
        if (!cursor) break;
      }
      if (active) {
        setCollections(all);
        if (all.length > 0) setCollectionId(all[0].id);
      }
    })().catch(() => {
      if (active) setCollections([]);
    });
    return () => {
      active = false;
    };
  }, [open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || slugs.length === 0) return;
    const creating = collectionId === "__new__" || !collections?.some((item) => item.id === collectionId);
    if (creating && (!newTitle.trim() || newTitle.trim().length > 60)) {
      setError(copy.errorName);
      return;
    }
    setPending(true);
    setError(null);
    try {
      if (creating) {
        if (slugs.length > 100) return setError(copy.errorLimit);
        const body = {
          title: newTitle.trim(),
          entries: slugs.map((slug) => ({
            target: { kind: "effect" as const, slug },
            scene: "",
          })),
        };
        const fingerprint = JSON.stringify(body);
        const key = newAssetSubmissionKey();
        keyRef.current = { fingerprint, key };
        await createCollection(body, key);
        onAdded(slugs.length, 0);
        return;
      }
      const detail = await fetchCollection(collectionId);
      const existingTargets = new Set(
        detail.currentVersion.entries.map((entry) => entry.targetKey),
      );
      const fresh = slugs.filter(
        (slug) => !existingTargets.has(`effect:${slug}:default`),
      );
      const skipped = slugs.length - fresh.length;
      if (fresh.length === 0) {
        setError(copy.batchNothing);
        return;
      }
      if (detail.currentVersion.entries.length + fresh.length > 100) {
        setError(copy.errorLimit);
        return;
      }
      const entries: CollectionEntryInput[] = detail.currentVersion.entries.map(
        (entry) => ({
          entryKey: entry.entryKey,
          target: !entry.available
            ? { kind: "placeholder" }
            : entry.target.kind === "effect"
              ? { kind: "effect", slug: entry.target.slug! }
              : {
                  kind: "preset",
                  presetId: entry.target.presetId!,
                  versionId: entry.target.presetVersionId!,
                },
          scene: entry.scene,
        }),
      );
      for (const slug of fresh) {
        entries.push({ target: { kind: "effect", slug }, scene: "" });
      }
      const body = {
        title: detail.title,
        description: detail.description,
        tags: detail.tags,
        entries,
        expectedRevision: detail.revision,
      };
      const fingerprint = JSON.stringify(body);
      if (!keyRef.current || keyRef.current.fingerprint !== fingerprint) {
        keyRef.current = { fingerprint, key: newAssetSubmissionKey() };
      }
      await saveCollectionVersion(collectionId, body, keyRef.current.key);
      onAdded(fresh.length, skipped);
    } catch (caught) {
      if (caught instanceof AssetApiError) {
        setError(
          copy[getAssetErrorKey(caught) as keyof typeof copy] as string,
        );
        if (caught.code === "REVISION_CONFLICT") {
          const next = await fetchWorks("collection", null, 50).catch(() => null);
          if (next) setCollections(next.items);
        }
      } else {
        setError(copy.errorNetwork);
      }
    } finally {
      setPending(false);
    }
  }

  const creating = collectionId === "__new__" || !collections?.some((item) => item.id === collectionId);
  return (
    <AssetModal
      open={open}
      title={copy.batchTitle}
      description={copy.batchDescription}
      onClose={onClose}
      busy={pending}
      footer={
        <>
          <button type="button" className={ui.secondary} onClick={onClose} disabled={pending}>
            {copy.cancel}
          </button>
          <button
            type="submit"
            form="batch-add-form"
            className={ui.primary}
            disabled={pending || collections === null || slugs.length === 0}
          >
            {pending ? copy.adding : creating ? copy.batchNewCollection : copy.addSelected}
          </button>
        </>
      }
    >
      <form id="batch-add-form" onSubmit={handleSubmit} noValidate>
        <div className={styles.selection}>
          <p className={styles.selectedLabel}>
            {copy.selectedCount.replace("{count}", String(slugs.length))}
          </p>
          <div className={styles.slugList}>
            {slugs.map((slug) => (
              <span key={slug} className={ui.pill}>
                {slug}
              </span>
            ))}
          </div>
        </div>

        <div className={`${ui.field} ${styles.field}`}>
          <label className={ui.label} htmlFor="batch-collection">
            {copy.collectionLabel}
          </label>
          <select
            id="batch-collection"
            className={ui.select}
            value={collectionId}
            onChange={(event) => {
              setCollectionId(event.target.value);
              setError(null);
            }}
            disabled={collections === null}
          >
            <option value="__new__">{copy.batchNewCollection}</option>
            {(collections ?? []).map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.title}
              </option>
            ))}
          </select>
        </div>

        {creating ? (
          <div className={`${ui.field} ${styles.field}`}>
            <label className={ui.label} htmlFor="batch-new-title">
              {copy.batchCreateName}
            </label>
            <input
              id="batch-new-title"
              data-autofocus
              className={ui.input}
              value={newTitle}
              maxLength={60}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder={copy.batchCreatePlaceholder}
            />
          </div>
        ) : null}

        {error ? (
          <p className={`${ui.error} ${styles.error}`} role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </AssetModal>
  );
}
