"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale } from "@/components/providers/Providers";
import type { EffectSpec, Params, PromptLang, PromptStack, Variant } from "@/content/effects/types";
import {
  AssetApiError,
  addCollectionEntry,
  createPreset,
  fetchAssetSpec,
  fetchPreset,
  fetchWorks,
  getAssetErrorKey,
  newAssetSubmissionKey,
  type AssetSpecInfo,
  type MutationResult,
  type PresetWork,
  type WorkSummary,
} from "@/lib/assets";
import { AssetModal } from "./AssetModal";
import ui from "./asset-ui.module.css";
import styles from "./AddToCollectionDialog.module.css";

type TargetChoice = "current" | "default" | "preset";

export function AddToCollectionDialog({
  open,
  spec,
  params,
  stack,
  variant,
  promptLang,
  initialTitle,
  onClose,
  onSaved,
  onRequireLogin,
}: {
  open: boolean;
  spec: EffectSpec;
  params: Params;
  stack: PromptStack;
  variant: Variant;
  promptLang: PromptLang;
  initialTitle?: string;
  onClose: () => void;
  onSaved: (result: MutationResult) => void;
  onRequireLogin: (title: string) => void;
}) {
  const { locale, t } = useLocale();
  const copy = t.assets;
  const [target, setTarget] = useState<TargetChoice>("current");
  const [title, setTitle] = useState("");
  const [collections, setCollections] = useState<WorkSummary[] | null>(null);
  const [presets, setPresets] = useState<WorkSummary[] | null>(null);
  const [collectionId, setCollectionId] = useState("");
  const [presetId, setPresetId] = useState("");
  const [presetDetail, setPresetDetail] = useState<PresetWork | null>(null);
  const [versionId, setVersionId] = useState("");
  const [specInfo, setSpecInfo] = useState<AssetSpecInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const submittingRef = useRef(false);
  const keyRef = useRef<{ fingerprint: string; key: string } | null>(null);

  async function loadDestinations() {
    const [collectionList, presetList] = await Promise.all([
      fetchWorks("collection", null, 50),
      fetchWorks("preset", null, 50),
    ]);
    setCollections(collectionList.items);
    setPresets(presetList.items);
  }

  useEffect(() => {
    if (!open) return;
    setTarget("current");
    setTitle(initialTitle?.trim() || `${spec.name[locale]} · ${locale === "zh" ? "我的设置" : "My setting"}`);
    setCollectionId("");
    setPresetId("");
    setPresetDetail(null);
    setVersionId("");
    setSpecInfo(null);
    setError(null);
    setMessage(null);
    keyRef.current = null;
    submittingRef.current = false;
    setPending(false);
    let active = true;
    loadDestinations()
      .then((presetsReady) => {
        if (!active) return;
        void presetsReady;
      })
      .catch(() => {
        if (active) {
          setCollections([]);
          setPresets([]);
        }
      });
    fetchAssetSpec(spec.slug)
      .then((info) => {
        if (active) setSpecInfo(info);
      })
      .catch(() => {
        if (active) setSpecInfo(null);
      });
    return () => {
      active = false;
    };
  }, [open, initialTitle, spec.name, spec.slug, locale]);

  useEffect(() => {
    if (!open || reloadTick === 0) return;
    let active = true;
    loadDestinations()
      .then(() => {
        if (active) setMessage(null);
      })
      .catch(() => {
        if (active) setCollections([]);
      });
    return () => {
      active = false;
    };
  }, [open, reloadTick]);

  useEffect(() => {
    if (!open || !presetId) {
      setPresetDetail(null);
      setVersionId("");
      return;
    }
    let active = true;
    setPresetDetail(null);
    fetchPreset(presetId)
      .then((detail) => {
        if (!active) return;
        setPresetDetail(detail);
        setVersionId(detail.currentVersion.id);
      })
      .catch(() => {
        if (active) {
          setPresetDetail(null);
          setError(copy.errorUnavailable);
        }
      });
    return () => {
      active = false;
    };
  }, [open, presetId, copy.errorUnavailable]);

  const selectedCollection = collections?.find((item) => item.id === collectionId);
  const disabled =
    pending ||
    !selectedCollection ||
    (target === "preset" && (!presetDetail || !versionId)) ||
    (target === "current" && (!specInfo || !title.trim()));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || pending || !selectedCollection) return;
    const cleanTitle = title.trim();
    if (target === "current") {
      if (!cleanTitle || cleanTitle.length > 60) {
        setError(copy.nameRequired);
        return;
      }
      if (!specInfo) {
        setError(copy.errorNetwork);
        return;
      }
    }
    if (target === "preset" && (!presetDetail || !versionId)) {
      setError(copy.errorUnavailable);
      return;
    }
    const expectedRevision = selectedCollection.revision;
    let body: Record<string, unknown>;
    if (target === "current") {
      body = {
        title: cleanTitle,
        target: { kind: "catalog", slug: spec.slug, specRef: specInfo!.specRef },
        params,
        stack,
        variant,
        promptLang,
        addTo: { collectionId: selectedCollection.id, expectedRevision },
      };
    } else if (target === "default") {
      body = {
        expectedRevision,
        target: { kind: "effect", slug: spec.slug },
      };
    } else {
      body = {
        expectedRevision,
        target: { kind: "preset", presetId, versionId },
      };
    }
    const fingerprint = JSON.stringify(body);
    if (!keyRef.current || keyRef.current.fingerprint !== fingerprint) {
      keyRef.current = { fingerprint, key: newAssetSubmissionKey() };
    }
    submittingRef.current = true;
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      let result: MutationResult;
      if (target === "current") {
        result = await createPreset(body as Parameters<typeof createPreset>[0], keyRef.current.key);
      } else {
        result = await addCollectionEntry(
          selectedCollection.id,
          body as Parameters<typeof addCollectionEntry>[1],
          keyRef.current.key,
        );
      }
      onSaved(result);
    } catch (caught) {
      if (caught instanceof AssetApiError) {
        if (caught.status === 401) {
          onRequireLogin(target === "current" ? cleanTitle : title);
          return;
        }
        setError(
          copy[getAssetErrorKey(caught) as keyof typeof copy] as string,
        );
        if (caught.code === "REVISION_CONFLICT") {
          setReloadTick((value) => value + 1);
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
      title={copy.addToCollection}
      description={copy.addDescription}
      onClose={onClose}
      busy={pending}
      footer={
        <>
          <button type="button" className={ui.secondary} onClick={onClose} disabled={pending}>
            {copy.cancel}
          </button>
          <button
            type="submit"
            form="asset-add-form"
            className={ui.primary}
            disabled={disabled}
          >
            {pending ? copy.adding : copy.add}
          </button>
        </>
      }
    >
      <form id="asset-add-form" onSubmit={handleSubmit} noValidate>
        <fieldset className={styles.targets}>
          <legend className={ui.label}>{copy.targetLabel}</legend>
          <div className={styles.targetGrid}>
            {(["current", "default", "preset"] as TargetChoice[]).map((choice) => (
              <label key={choice} className={styles.targetOption}>
                <input
                  type="radio"
                  name="asset-add-target"
                  value={choice}
                  checked={target === choice}
                  onChange={() => {
                    setTarget(choice);
                    setError(null);
                  }}
                  disabled={choice === "preset" && presets !== null && presets.length === 0}
                />
                <span>
                  <strong>
                    {choice === "current"
                      ? copy.targetCurrent
                      : choice === "default"
                        ? copy.targetDefault
                        : copy.targetPreset}
                  </strong>
                  <small>
                    {choice === "current"
                      ? copy.saveDescription
                      : choice === "default"
                        ? copy.emptyCollectionDescription
                        : copy.noPresets}
                  </small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {target === "current" ? (
          <div className={`${ui.field} ${styles.fields}`}>
            <label className={ui.label} htmlFor="asset-add-preset-title">
              {copy.nameLabel}
            </label>
            <input
              id="asset-add-preset-title"
              data-autofocus
              className={ui.input}
              value={title}
              maxLength={60}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={copy.namePlaceholder}
            />
          </div>
        ) : null}

        {target === "preset" ? (
          <div className={`${styles.fields}`}>
            <div className={ui.field}>
              <label className={ui.label} htmlFor="asset-add-preset">
                {copy.selectPreset}
              </label>
              <select
                id="asset-add-preset"
                className={ui.select}
                value={presetId}
                onChange={(event) => setPresetId(event.target.value)}
              >
                <option value="">{copy.selectPreset}</option>
                {(presets ?? []).map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.title}
                  </option>
                ))}
              </select>
            </div>
            {presetDetail ? (
              <div className={ui.field}>
                <label className={ui.label} htmlFor="asset-add-version">
                  {copy.selectVersion}
                </label>
                <select
                  id="asset-add-version"
                  className={ui.select}
                  value={versionId}
                  onChange={(event) => setVersionId(event.target.value)}
                >
                  {presetDetail.versions.map((version) => (
                    <option key={version.id} value={version.id}>
                      {copy.versionLabel.replace("{version}", String(version.number))} · {version.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={`${ui.field} ${styles.fields}`}>
          <label className={ui.label} htmlFor="asset-add-collection">
            {copy.collectionLabel}
          </label>
          <select
            id="asset-add-collection"
            className={ui.select}
            value={collectionId}
            onChange={(event) => setCollectionId(event.target.value)}
            disabled={collections === null}
          >
            <option value="">{copy.selectCollection}</option>
            {(collections ?? []).map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.title} · {copy.itemCount.replace("{count}", String(collection.entryCount ?? 0))}
              </option>
            ))}
          </select>
          {collections && collections.length === 0 ? (
            <p className={ui.hint}>
              {copy.emptyCollectionsDescription}{" "}
              <a href="/me/collections/new" className={styles.link}>
                {copy.newCollection}
              </a>
            </p>
          ) : null}
        </div>

        {error ? (
          <p className={`${ui.error} ${styles.message}`} role="alert">
            {error}
          </p>
        ) : null}
        {message ? (
          <p className={`${ui.success} ${styles.message}`} role="status">
            {message}
          </p>
        ) : null}
      </form>
    </AssetModal>
  );
}
