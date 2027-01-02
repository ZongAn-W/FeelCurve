"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import type { EffectSpec, Params, PromptLang, PromptStack, Variant } from "@/content/effects/types";
import { paramDisplay } from "@/content/effects/types";
import {
  AssetApiError,
  newAssetSubmissionKey,
  restorePresetVersion,
  type MutationResult,
  type PresetVersionSnapshot,
  type PresetWork,
} from "@/lib/assets";
import { AssetModal } from "./AssetModal";
import ui from "./asset-ui.module.css";
import styles from "./VersionHistoryDialog.module.css";

function displayValue(spec: EffectSpec, key: string, params: Params, locale: "zh" | "en") {
  const param = spec.params.find((item) => item.key === key);
  if (!param) return String(params[key] ?? "");
  if (param.kind === "boolean") {
    return params[key]
      ? locale === "zh"
        ? "开启"
        : "on"
      : locale === "zh"
        ? "关闭"
        : "off";
  }
  return `${paramDisplay(param, params)}${param.unit ? ` ${param.unit}` : ""}`;
}

export function VersionHistoryDialog({
  open,
  preset,
  spec,
  current,
  onClose,
  onRestored,
  onLoadVersion,
  onRefresh,
}: {
  open: boolean;
  preset: PresetWork;
  spec: EffectSpec;
  current: {
    params: Params;
    stack: PromptStack;
    variant: Variant;
    promptLang: PromptLang;
  };
  onClose: () => void;
  onRestored: (result: MutationResult, version: PresetVersionSnapshot) => void;
  onLoadVersion: (version: PresetVersionSnapshot) => void;
  onRefresh: () => Promise<void>;
}) {
  const { locale, t } = useLocale();
  const copy = t.assets;
  const [selectedId, setSelectedId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const keyRef = useRef<{ fingerprint: string; key: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = preset.versions.find(
      (version) => version.id !== preset.currentVersion.id,
    );
    setSelectedId(previous?.id ?? preset.currentVersion.id);
    setError(null);
    setPending(false);
    keyRef.current = null;
  }, [open, preset.id, preset.currentVersion.id, preset.versions]);

  const selected =
    preset.versions.find((version) => version.id === selectedId) ??
    preset.versions[0];
  if (!selected) return null;

  const paramChanges = spec.params
    .filter((param) => selected.setting.params[param.key] !== current.params[param.key])
    .map((param) => ({
      key: param.key,
      label: param.label[locale],
      selected: displayValue(spec, param.key, selected.setting.params as Params, locale),
      current: displayValue(spec, param.key, current.params, locale),
    }));
  const settingRows: Array<{ label: string; selected: string; current: string }> = [];
  if (selected.setting.stack !== current.stack) {
    settingRows.push({
      label: copy.stackLabel,
      selected: selected.setting.stack,
      current: current.stack,
    });
  }
  if (selected.setting.variant !== current.variant) {
    settingRows.push({
      label: copy.variantLabel,
      selected: selected.setting.variant,
      current: current.variant,
    });
  }
  if (selected.setting.promptLang !== current.promptLang) {
    settingRows.push({
      label: copy.promptLangLabel,
      selected: selected.setting.promptLang,
      current: current.promptLang,
    });
  }
  if (selected.title !== preset.title) {
    settingRows.push({
      label: copy.titleLabel,
      selected: selected.title,
      current: preset.title,
    });
  }

  async function handleRestore() {
    if (pending || selected.id === preset.currentVersion.id) return;
    const fingerprint = `${selected.id}:${preset.revision}`;
    if (!keyRef.current || keyRef.current.fingerprint !== fingerprint) {
      keyRef.current = { fingerprint, key: newAssetSubmissionKey() };
    }
    setPending(true);
    setError(null);
    try {
      const result = await restorePresetVersion(
        preset.id,
        selected.id,
        preset.revision,
        keyRef.current.key,
      );
      onRestored(result, selected);
    } catch (caught) {
      if (caught instanceof AssetApiError) {
        if (caught.code === "SPEC_CHANGED") {
          onClose();
          onLoadVersion(selected);
          return;
        }
        if (caught.code === "REVISION_CONFLICT") {
          setError(copy.conflictPreset);
          try {
            await onRefresh();
          } catch {
            // Keep the conflict message if the refresh also fails.
          }
          return;
        }
        setError(
          caught.status === 401
            ? copy.errorAuth
            : caught.code === "INVALID_SETTINGS"
              ? copy.errorInvalidSettings
              : copy.errorGeneric,
        );
      } else {
        setError(copy.errorNetwork);
      }
    } finally {
      setPending(false);
    }
  }

  const dateFormatter = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <AssetModal
      open={open}
      size="lg"
      title={copy.versionsTitle}
      description={copy.versionsDescription}
      onClose={onClose}
      busy={pending}
      footer={
        <>
          <button type="button" className={ui.secondary} onClick={onClose} disabled={pending}>
            {copy.close}
          </button>
          <button
            type="button"
            className={ui.primary}
            onClick={() => void handleRestore()}
            disabled={pending || selected.id === preset.currentVersion.id}
          >
            {pending ? copy.restoring : copy.restore}
          </button>
        </>
      }
    >
      <div className={styles.layout}>
        <aside className={styles.history}>
          <p className={styles.asideLabel}>{copy.versionHistory}</p>
          <div className={styles.versionList} role="listbox" aria-label={copy.versionHistory}>
            {preset.versions.map((version) => (
              <button
                key={version.id}
                type="button"
                role="option"
                aria-selected={selected.id === version.id}
                className={styles.versionItem}
                onClick={() => setSelectedId(version.id)}
                disabled={pending}
              >
                <span className={styles.versionNumber}>
                  v{version.number}
                </span>
                <span className={styles.versionInfo}>
                  <strong>{version.title}</strong>
                  <small>
                    {dateFormatter.format(new Date(version.createdAt))}
                  </small>
                </span>
                {version.id === preset.currentVersion.id ? (
                  <span className={ui.pill}>{copy.current}</span>
                ) : null}
              </button>
            ))}
          </div>
        </aside>

        <section className={styles.compare} aria-live="polite">
          <div className={styles.compareHead}>
            <div>
              <p className={styles.asideLabel}>{copy.changesTitle}</p>
              <h3>{copy.versionLabel.replace("{version}", String(selected.number))}</h3>
            </div>
            <p className={ui.hint}>{copy.restoreHint}</p>
          </div>

          {paramChanges.length === 0 && settingRows.length === 0 ? (
            <p className={ui.notice}>{copy.noParamChanges}</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{copy.paramLabel}</th>
                    <th>{copy.savedValue}</th>
                    <th>{copy.currentValue}</th>
                  </tr>
                </thead>
                <tbody>
                  {paramChanges.map((change) => (
                    <tr key={change.key}>
                      <th scope="row">{change.label}</th>
                      <td className={ui.mono}>{change.selected}</td>
                      <td className={ui.mono}>{change.current}</td>
                    </tr>
                  ))}
                  {settingRows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td className={ui.mono}>{row.selected}</td>
                      <td className={ui.mono}>{row.current}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {error ? (
            <p className={`${ui.error} ${styles.error}`} role="alert">
              {error}
            </p>
          ) : null}
        </section>
      </div>
    </AssetModal>
  );
}
