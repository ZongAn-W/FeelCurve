"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale } from "@/components/providers/Providers";
import type { EffectSpec, Params, PromptLang, PromptStack, Variant } from "@/content/effects/types";
import { paramDisplay } from "@/content/effects/types";
import {
  AssetApiError,
  createPreset,
  fetchAssetSpec,
  fetchWorks,
  getAssetErrorKey,
  newAssetSubmissionKey,
  savePresetVersion,
  type AssetSpecInfo,
  type MutationResult,
  type WorkSummary,
} from "@/lib/assets";
import { AssetModal } from "./AssetModal";
import ui from "./asset-ui.module.css";
import styles from "./SavePresetDialog.module.css";

export type PresetDraftMeta = {
  title?: string;
  description?: string;
  tags?: string[];
};

export function SavePresetDialog({
  open,
  mode,
  spec,
  params,
  stack,
  variant,
  promptLang,
  presetId,
  expectedRevision,
  initialTitle,
  initialDescription,
  initialTags,
  onClose,
  onSaved,
  onConflict,
  onRequireLogin,
}: {
  open: boolean;
  mode: "create" | "version";
  spec: EffectSpec;
  params: Params;
  stack: PromptStack;
  variant: Variant;
  promptLang: PromptLang;
  presetId?: string;
  expectedRevision?: number;
  initialTitle?: string;
  initialDescription?: string;
  initialTags?: string[];
  onClose: () => void;
  onSaved: (result: MutationResult) => void;
  onConflict?: (error: AssetApiError) => void;
  onRequireLogin: (draft: PresetDraftMeta) => void;
}) {
  const { locale, t } = useLocale();
  const copy = t.assets;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [collections, setCollections] = useState<WorkSummary[] | null>(null);
  const [collectionId, setCollectionId] = useState("");
  const [specInfo, setSpecInfo] = useState<AssetSpecInfo | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reloadVersion, setReloadVersion] = useState(0);
  const submittingRef = useRef(false);
  const keyRef = useRef<{ fingerprint: string; key: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initialTitle?.trim() || spec.name[locale]);
    setDescription(initialDescription ?? "");
    setTagsText((initialTags ?? []).join(", "));
    setCollectionId("");
    setError(null);
    setMetaError(null);
    setSpecInfo(null);
    keyRef.current = null;
    submittingRef.current = false;
    setPending(false);
  }, [open, initialTitle, initialDescription, initialTags, spec.name, locale]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setMetaError(null);
    fetchAssetSpec(spec.slug)
      .then((info) => {
        if (active) setSpecInfo(info);
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setMetaError(
          caught instanceof AssetApiError &&
            (caught.code === "EFFECT_UNAVAILABLE" || caught.code === "ASSETS_DISABLED")
            ? caught.code === "ASSETS_DISABLED"
              ? copy.errorDisabled
              : copy.specUnavailableDescription
            : copy.errorNetwork,
        );
      });
    return () => {
      active = false;
    };
  }, [open, spec.slug, reloadVersion, copy.errorDisabled, copy.errorNetwork, copy.specUnavailableDescription]);

  useEffect(() => {
    if (!open || mode !== "create") return;
    let active = true;
    setCollections(null);
    (async () => {
      const all: WorkSummary[] = [];
      let cursor: string | null = null;
      for (let page = 0; page < 6; page += 1) {
        const result = await fetchWorks("collection", cursor, 50);
        all.push(...result.items);
        cursor = result.nextCursor;
        if (!cursor) break;
      }
      if (active) setCollections(all);
    })().catch(() => {
      if (active) setCollections([]);
    });
    return () => {
      active = false;
    };
  }, [open, mode]);

  const parsedTags = tagsText
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
  const changed = spec.params
    .filter((param) => params[param.key] !== param.default)
    .slice(0, 4)
    .map((param) => {
      const label = param.label[locale];
      if (param.kind === "boolean") {
        const value = params[param.key]
          ? locale === "zh"
            ? "开启"
            : "on"
          : locale === "zh"
            ? "关闭"
            : "off";
        return `${label} ${value}`;
      }
      return `${label} ${paramDisplay(param, params)}${param.unit ? ` ${param.unit}` : ""}`;
    });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || pending) return;
    if (!specInfo) {
      setError(metaError ?? copy.errorNetwork);
      return;
    }
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    if (!cleanTitle || cleanTitle.length > 60) {
      setError(copy.nameRequired);
      return;
    }
    if (cleanDescription.length > 500) {
      setError(copy.descriptionTooLong);
      return;
    }
    if (
      parsedTags.length > 5 ||
      parsedTags.some((tag) => tag.length > 24)
    ) {
      setError(copy.tagsHint);
      return;
    }
    const selectedCollection =
      mode === "create" && collectionId
        ? collections?.find((item) => item.id === collectionId)
        : undefined;
    const base = {
      title: cleanTitle,
      description: cleanDescription,
      tags: parsedTags,
      target: {
        kind: "catalog" as const,
        slug: spec.slug,
        specRef: specInfo.specRef,
      },
      params,
      stack,
      variant,
      promptLang,
    };
    const body =
      mode === "create"
        ? {
            ...base,
            ...(selectedCollection
              ? {
                  addTo: {
                    collectionId: selectedCollection.id,
                    expectedRevision: selectedCollection.revision,
                  },
                }
              : {}),
          }
        : { ...base, expectedRevision: expectedRevision ?? 0 };
    const fingerprint = JSON.stringify(body);
    if (!keyRef.current || keyRef.current.fingerprint !== fingerprint) {
      keyRef.current = { fingerprint, key: newAssetSubmissionKey() };
    }
    const key = keyRef.current.key;
    submittingRef.current = true;
    setPending(true);
    setError(null);
    try {
      const result =
        mode === "create"
          ? await createPreset(body as Parameters<typeof createPreset>[0], key)
          : await savePresetVersion(presetId!, body as Parameters<typeof savePresetVersion>[1], key);
      onSaved(result);
    } catch (caught) {
      if (caught instanceof AssetApiError) {
        if (caught.status === 401) {
          onRequireLogin({
            title: cleanTitle,
            description: cleanDescription,
            tags: parsedTags,
          });
          return;
        }
        if (caught.code === "REVISION_CONFLICT" && onConflict) {
          onConflict(caught);
          return;
        }
        const message = copy[getAssetErrorKey(caught) as keyof typeof copy];
        setError(
          Array.isArray(caught.data.issues) && caught.data.issues.length > 0
            ? `${message} ${caught.data.issues
                .slice(0, 4)
                .map((issue) => {
                  const record = issue as { key?: string; code?: string };
                  return `${record.key ?? ""} ${record.code ?? ""}`.trim();
                })
                .join(", ")}`
            : message,
        );
        if (caught.code === "REVISION_CONFLICT" && mode === "create") {
          // Refresh collection revisions so the user can pick the latest one.
          setCollectionId("");
          setReloadVersion((value) => value + 1);
        }
      } else {
        setError(copy.errorNetwork);
      }
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <AssetModal
      open={open}
      title={mode === "create" ? copy.saveTitle : copy.saveVersionTitle}
      description={mode === "create" ? copy.saveDescription : copy.saveVersionDescription}
      onClose={onClose}
      busy={pending}
      footer={
        <>
          <button
            type="button"
            className={ui.secondary}
            onClick={onClose}
            disabled={pending}
          >
            {copy.cancel}
          </button>
          <button
            type="submit"
            form="asset-save-form"
            className={ui.primary}
            disabled={pending || !specInfo}
          >
            {pending ? copy.saving : copy.save}
          </button>
        </>
      }
    >
      <form id="asset-save-form" onSubmit={handleSubmit} noValidate>
        {changed.length > 0 ? (
          <div className={styles.summary}>
            <span className={styles.summaryLabel}>{copy.changeSummary}</span>
            <div className={styles.summaryChips}>
              {changed.map((item) => (
                <span key={item} className={styles.chip}>
                  {item}
                </span>
              ))}
              {spec.params.length > changed.length && changed.length === 4 ? (
                <span className={styles.more}>+{spec.params.length - 4}</span>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className={ui.field}>
          <label className={ui.label} htmlFor="asset-save-title">
            {copy.nameLabel}
          </label>
          <input
            id="asset-save-title"
            data-autofocus
            className={ui.input}
            value={title}
            maxLength={60}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={copy.namePlaceholder}
            required
          />
        </div>

        <div className={ui.field}>
          <div className={ui.labelRow}>
            <label className={ui.label} htmlFor="asset-save-description">
              {copy.descriptionLabel}
            </label>
            <span className={ui.optional}>{description.length}/500</span>
          </div>
          <textarea
            id="asset-save-description"
            className={ui.textarea}
            value={description}
            maxLength={500}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={copy.descriptionPlaceholder}
            rows={2}
          />
        </div>

        <div className={ui.field}>
          <label className={ui.label} htmlFor="asset-save-tags">
            {copy.tagsLabel}
          </label>
          <input
            id="asset-save-tags"
            className={ui.input}
            value={tagsText}
            onChange={(event) => setTagsText(event.target.value)}
            placeholder={copy.tagsPlaceholder}
            autoComplete="off"
          />
          <p className={ui.hint}>{copy.tagsHint}</p>
        </div>

        {mode === "create" ? (
          <div className={`${ui.field} ${styles.collectionField}`}>
            <label className={ui.label} htmlFor="asset-save-collection">
              {copy.addToCollectionOptional}
            </label>
            <select
              id="asset-save-collection"
              className={ui.select}
              value={collectionId}
              onChange={(event) => setCollectionId(event.target.value)}
              disabled={collections === null}
            >
              <option value="">{copy.noCollection}</option>
              {(collections ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
            {collections && collections.length === 0 ? (
              <p className={ui.hint}>{copy.emptyCollectionsDescription}</p>
            ) : null}
          </div>
        ) : null}

        {metaError ? (
          <p className={`${ui.error} ${styles.error}`} role="alert">
            {metaError}
          </p>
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
