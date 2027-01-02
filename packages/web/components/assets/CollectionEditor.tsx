"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useEffects } from "@/components/site/useEffects";
import {
  AssetApiError,
  createCollection,
  fetchAssetSpec,
  fetchCollection,
  fetchPreset,
  fetchWorks,
  getAssetErrorKey,
  newAssetSubmissionKey,
  saveCollectionVersion,
  savePrivateNote,
  type AssetParams,
  type AssetSpecInfo,
  type CollectionEntryInput,
  type CollectionEntrySnapshot,
  type CollectionWork,
  type EntrySnapshot,
  type PresetWork,
  type WorkSummary,
} from "@/lib/assets";
import { AssetsStateView } from "./AssetsStateView";
import { AssetModal } from "./AssetModal";
import { DeleteWorkDialog } from "./DeleteWorkDialog";
import { useAssetsFeature } from "./AssetsFeatureProvider";
import ui from "./asset-ui.module.css";
import view from "./assets-view.module.css";
import styles from "./CollectionEditor.module.css";
import { WorkCommunityBar } from "@/components/community/WorkCommunityBar";

type LocalEntry = Omit<CollectionEntrySnapshot, "position" | "entryKey"> & {
  clientId: string;
  entryKey?: string;
  isNew: boolean;
  noteDirty?: boolean;
  noteStatus?: "saving" | "saved" | "error";
};

function toParams(spec: AssetSpecInfo): AssetParams {
  return Object.fromEntries(
    spec.params.map((param) => [param.key, param.default]),
  ) as AssetParams;
}

function localEntryFromServer(entry: CollectionEntrySnapshot): LocalEntry {
  return {
    ...entry,
    clientId: entry.entryKey,
    isNew: false,
    noteDirty: false,
    noteStatus: undefined,
  };
}

function copyTitle(title: string, locale: "zh" | "en"): string {
  const suffix = locale === "zh" ? " · 副本" : " (copy)";
  return `${title.slice(0, 60 - suffix.length)}${suffix}`;
}

function parseTags(text: string): string[] {
  return text
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function CollectionEditor({ collectionId }: { collectionId?: string }) {
  const { locale, t } = useLocale();
  const copy = t.assets;
  const router = useRouter();
  const { user, loading: authLoading, refresh: refreshAuth } = useAuth();
  const feature = useAssetsFeature();
  const modules = useEffects();
  const [gate, setGate] = useState<
    "loading" | "ready" | "disabled" | "login" | "notfound" | "error"
  >(collectionId ? "loading" : "ready");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const [revision, setRevision] = useState<number | null>(null);
  const [collectionTitle, setCollectionTitle] = useState("");
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [presets, setPresets] = useState<WorkSummary[] | null>(null);
  const [targetKind, setTargetKind] = useState<"effect" | "preset">("effect");
  const [effectSlug, setEffectSlug] = useState("");
  const [presetId, setPresetId] = useState("");
  const [presetDetail, setPresetDetail] = useState<PresetWork | null>(null);
  const [versionId, setVersionId] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [workDetail, setWorkDetail] = useState<CollectionWork | null>(null);
  const saveKeyRef = useRef<{ fingerprint: string; key: string } | null>(null);
  const submittingRef = useRef(false);
  const dragKeyRef = useRef<string | null>(null);

  const sortedModules = useMemo(
    () =>
      [...modules].sort((a, b) =>
        a.spec.name[locale].localeCompare(b.spec.name[locale]),
      ),
    [modules, locale],
  );
  const moduleNames = useMemo(
    () =>
      Object.fromEntries(
        modules.map((module) => [
          module.spec.slug,
          module.spec.name[locale],
        ]),
      ) as Record<string, string>,
    [modules, locale],
  );

  useEffect(() => {
    if (!effectSlug && sortedModules[0]) {
      setEffectSlug(sortedModules[0].spec.slug);
    }
  }, [effectSlug, sortedModules]);

  useEffect(() => {
    if (authLoading || feature.loading) return;
    if (!feature.enabled) {
      setGate("disabled");
      return;
    }
    if (!user) {
      setGate("login");
      return;
    }
    if (!collectionId) {
      setGate("ready");
      setRevision(null);
      return;
    }
    let active = true;
    setGate("loading");
    setError(null);
    fetchCollection(collectionId)
      .then((detail) => {
        if (!active) return;
        applyDetail(detail, false);
        setGate("ready");
      })
      .catch(async (caught: unknown) => {
        if (!active) return;
        if (caught instanceof AssetApiError) {
          if (caught.status === 401) {
            await refreshAuth();
            if (active) setGate("login");
            return;
          }
          if (caught.status === 403) {
            setGate("disabled");
            return;
          }
          if (caught.status === 404) {
            setGate("notfound");
            return;
          }
        }
        setGate("error");
      });
    return () => {
      active = false;
    };
    // applyDetail is local state-only and intentionally excluded from reload loops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionId, authLoading, feature.loading, feature.enabled, user, refreshAuth, attempt]);

  useEffect(() => {
    if (gate !== "ready") return;
    let active = true;
    (async () => {
      const all: WorkSummary[] = [];
      let cursor: string | null = null;
      for (let page = 0; page < 6; page += 1) {
        const result = await fetchWorks("preset", cursor, 50);
        all.push(...result.items);
        cursor = result.nextCursor;
        if (!cursor) break;
      }
      if (active) setPresets(all);
    })().catch(() => {
      if (active) setPresets([]);
    });
    return () => {
      active = false;
    };
  }, [gate]);

  useEffect(() => {
    if (!presetId) {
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
          setAddError(copy.errorUnavailable);
        }
      });
    return () => {
      active = false;
    };
  }, [presetId, copy.errorUnavailable]);

  useEffect(() => {
    if (!dirty && !entries.some((entry) => entry.noteDirty)) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty, entries]);

  function applyDetail(detail: CollectionWork, preserveDirtyNotes = true) {
    const previous = new Map(entries.map((entry) => [entry.entryKey, entry]));
    const nextEntries = detail.currentVersion.entries.map((entry) => {
      const local = localEntryFromServer(entry);
      const old = previous.get(entry.entryKey);
      if (preserveDirtyNotes && old?.noteDirty) {
        return { ...local, note: old.note, noteDirty: true };
      }
      return local;
    });
    setTitle(detail.title);
    setDescription(detail.description);
    setTagsText(detail.tags.join(", "));
    setEntries(nextEntries);
    setRevision(detail.revision);
    setWorkDetail(detail);
    setCollectionTitle(detail.title);
    setDirty(false);
    setConflictOpen(false);
  }

  function markDirty() {
    setDirty(true);
    setNotice(null);
  }

  async function addEntry() {
    if (adding) return;
    if (entries.length >= 100) {
      setAddError(copy.errorLimit);
      return;
    }
    setAdding(true);
    setAddError(null);
    try {
      if (targetKind === "effect") {
        if (!effectSlug) return;
        const targetKey = `effect:${effectSlug}:default`;
        if (entries.some((entry) => entry.targetKey === targetKey)) {
          setAddError(copy.errorDuplicate);
          return;
        }
        const spec = await fetchAssetSpec(effectSlug);
        const settings: EntrySnapshot = {
          target: {
            kind: "catalog",
            slug: effectSlug,
            specRef: spec.specRef,
            runtimeRef: spec.runtimeRef,
          },
          params: toParams(spec),
          stack: "react",
          variant: "full",
          promptLang: "zh",
          title: moduleNames[effectSlug] ?? effectSlug,
        };
        const entry: LocalEntry = {
          clientId: newAssetSubmissionKey(),
          target: { kind: "effect", slug: effectSlug },
          targetKey,
          title: moduleNames[effectSlug] ?? effectSlug,
          scene: "",
          note: "",
          available: true,
          unavailableReason: null,
          settings,
          latestPresetVersion: null,
          updateAvailable: false,
          isNew: true,
        };
        setEntries((current) => [...current, entry]);
        markDirty();
        return;
      }
      if (!presetDetail || !versionId) return;
      const version = presetDetail.versions.find((item) => item.id === versionId);
      if (!version) return;
      const targetKey = `preset:${presetDetail.id}:${version.id}`;
      if (entries.some((entry) => entry.targetKey === targetKey)) {
        setAddError(copy.errorDuplicate);
        return;
      }
      const settings: EntrySnapshot = {
        ...version.setting,
        title: version.title,
        targetTitle: version.title,
        presetId: presetDetail.id,
        presetVersionId: version.id,
        presetVersionNumber: version.number,
      };
      const entry: LocalEntry = {
        clientId: newAssetSubmissionKey(),
        target: {
          kind: "preset",
          presetId: presetDetail.id,
          presetVersionId: version.id,
          presetVersionNumber: version.number,
        },
        targetKey,
        title: version.title,
        scene: "",
        note: "",
        available: true,
        unavailableReason: null,
        settings,
        latestPresetVersion: {
          id: presetDetail.currentVersion.id,
          number: presetDetail.currentVersion.number,
        },
        updateAvailable: version.id !== presetDetail.currentVersion.id,
        isNew: true,
      };
      setEntries((current) => [...current, entry]);
      markDirty();
    } catch (caught) {
      setAddError(
        caught instanceof AssetApiError
          ? (copy[getAssetErrorKey(caught) as keyof typeof copy] as string)
          : copy.errorNetwork,
      );
    } finally {
      setAdding(false);
    }
  }

  function moveEntry(key: string, toIndex: number) {
    setEntries((current) => {
      const from = current.findIndex((entry) => entry.clientId === key);
      if (from < 0) return current;
      const target = Math.max(0, Math.min(current.length - 1, toIndex));
      if (target === from) return current;
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(target, 0, item);
      return next;
    });
    markDirty();
  }

  function focusHandle(key: string) {
    window.requestAnimationFrame(() => {
      const buttons = Array.from(
        document.querySelectorAll<HTMLButtonElement>("[data-drag-handle]"),
      );
      buttons.find((button) => button.dataset.dragHandle === key)?.focus();
    });
  }

  function handleHandleKeyDown(event: KeyboardEvent<HTMLButtonElement>, entry: LocalEntry, index: number) {
    let target: number | null = null;
    if (event.key === "ArrowUp") target = index - 1;
    else if (event.key === "ArrowDown") target = index + 1;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = entries.length - 1;
    if (target === null) return;
    event.preventDefault();
    moveEntry(entry.clientId, target);
    focusHandle(entry.clientId);
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>, key: string) {
    if (event.button !== 0) return;
    dragKeyRef.current = key;
    setDraggingKey(key);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const key = dragKeyRef.current;
    if (!key) return;
    const element = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-entry-key]");
    const overKey = element?.dataset.entryKey;
    if (!overKey || overKey === key) return;
    const rect = element.getBoundingClientRect();
    const after = event.clientY > rect.top + rect.height / 2;
    setEntries((current) => {
      const from = current.findIndex((entry) => entry.clientId === key);
      const over = current.findIndex((entry) => entry.clientId === overKey);
      if (from < 0 || over < 0) return current;
      const next = [...current];
      const [item] = next.splice(from, 1);
      let target = over;
      if (from < over) target -= 1;
      if (after) target += 1;
      target = Math.max(0, Math.min(next.length, target));
      next.splice(target, 0, item);
      return next;
    });
    markDirty();
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragKeyRef.current = null;
    setDraggingKey(null);
  }

  function updateEntry(key: string, patch: Partial<LocalEntry>) {
    setEntries((current) =>
      current.map((entry) =>
        entry.clientId === key ? { ...entry, ...patch } : entry,
      ),
    );
    markDirty();
  }

  function updateNoteDraft(key: string, text: string) {
    setEntries((current) =>
      current.map((entry) =>
        entry.clientId === key
          ? {
              ...entry,
              note: text,
              noteDirty: true,
              noteStatus: undefined,
            }
          : entry,
      ),
    );
  }

  async function saveNote(entry: LocalEntry) {
    if (!collectionId || !entry.entryKey || entry.isNew) return;
    setEntries((current) =>
      current.map((item) =>
        item.clientId === entry.clientId
          ? { ...item, noteStatus: "saving" }
          : item,
      ),
    );
    try {
      const result = await savePrivateNote(
        collectionId,
        entry.entryKey,
        entry.note.trim(),
      );
      setEntries((current) =>
        current.map((item) =>
          item.clientId === entry.clientId
            ? {
                ...item,
                note: result.text,
                noteDirty: false,
                noteStatus: "saved",
              }
            : item,
        ),
      );
    } catch (caught) {
      setEntries((current) =>
        current.map((item) =>
          item.clientId === entry.clientId
            ? { ...item, noteStatus: "error" }
            : item,
        ),
      );
      setNotice(
        caught instanceof AssetApiError
          ? (copy[getAssetErrorKey(caught) as keyof typeof copy] as string)
          : copy.errorNetwork,
      );
    }
  }

  async function useLatestVersion(entry: LocalEntry) {
    if (!entry.target.presetId || !entry.latestPresetVersion || updatingKey) return;
    const nextTargetKey = `preset:${entry.target.presetId}:${entry.latestPresetVersion.id}`;
    if (
      entries.some(
        (item) => item.clientId !== entry.clientId && item.targetKey === nextTargetKey,
      )
    ) {
      setNotice(copy.errorDuplicate);
      return;
    }
    setUpdatingKey(entry.clientId);
    try {
      const detail = await fetchPreset(entry.target.presetId);
      const version = detail.versions.find(
        (item) => item.id === entry.latestPresetVersion!.id,
      );
      if (!version) throw new Error("VERSION_UNAVAILABLE");
      const settings: EntrySnapshot = {
        ...version.setting,
        title: version.title,
        targetTitle: version.title,
        presetId: detail.id,
        presetVersionId: version.id,
        presetVersionNumber: version.number,
      };
      setEntries((current) =>
        current.map((item) =>
          item.clientId === entry.clientId
            ? {
                ...item,
                target: {
                  kind: "preset",
                  presetId: detail.id,
                  presetVersionId: version.id,
                  presetVersionNumber: version.number,
                },
                targetKey: nextTargetKey,
                title: version.title,
                settings,
                available: true,
                unavailableReason: null,
                updateAvailable: false,
                latestPresetVersion: {
                  id: detail.currentVersion.id,
                  number: detail.currentVersion.number,
                },
              }
            : item,
        ),
      );
      markDirty();
    } catch {
      setNotice(copy.errorUnavailable);
    } finally {
      setUpdatingKey(null);
    }
  }

  function buildPayload(copyMode = false) {
    const parsedTags = parseTags(tagsText);
    const payloadEntries: CollectionEntryInput[] = [];
    for (const entry of entries) {
      if (copyMode && !entry.available) continue;
      let target: CollectionEntryInput["target"];
      if (!entry.available) {
        target = { kind: "placeholder" };
      } else if (entry.target.kind === "effect") {
        target = { kind: "effect", slug: entry.target.slug! };
      } else {
        target = {
          kind: "preset",
          presetId: entry.target.presetId!,
          versionId: entry.target.presetVersionId!,
        };
      }
      payloadEntries.push({
        ...(entry.entryKey ? { entryKey: entry.entryKey } : {}),
        target,
        scene: entry.scene.trim(),
      });
    }
    return {
      title: copyMode ? copyTitle(title.trim(), locale) : title.trim(),
      description: description.trim(),
      tags: parsedTags,
      entries: payloadEntries,
    };
  }

  function validateForm(): boolean {
    const cleanTitle = title.trim();
    if (!cleanTitle || cleanTitle.length > 60) {
      setError(copy.errorName);
      return false;
    }
    if (description.trim().length > 500) {
      setError(copy.errorDescription);
      return false;
    }
    const parsedTags = parseTags(tagsText);
    if (parsedTags.length > 5 || parsedTags.some((tag) => tag.length > 24)) {
      setError(copy.tagsHint);
      return false;
    }
    if (entries.length > 100) {
      setError(copy.errorLimit);
      return false;
    }
    return true;
  }

  async function submitCollection() {
    if (submittingRef.current || pending || !validateForm()) return;
    const body = buildPayload(false);
    const fingerprint = JSON.stringify({
      body,
      revision,
      id: collectionId ?? "new",
    });
    if (!saveKeyRef.current || saveKeyRef.current.fingerprint !== fingerprint) {
      saveKeyRef.current = { fingerprint, key: newAssetSubmissionKey() };
    }
    submittingRef.current = true;
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      if (!collectionId) {
        const result = await createCollection(
          body,
          saveKeyRef.current.key,
        );
        saveKeyRef.current = null;
        router.replace(`/me/collections/${encodeURIComponent(result.id)}`);
        router.refresh();
        return;
      }
      if (revision === null) return;
      const result = await saveCollectionVersion(
        collectionId,
        { ...body, expectedRevision: revision },
        saveKeyRef.current.key,
      );
      void result;
      saveKeyRef.current = null;
      const detail = await fetchCollection(collectionId);
      applyDetail(detail, true);
      setNotice(copy.collectionSavedNotice);
    } catch (caught) {
      if (caught instanceof AssetApiError) {
        if (caught.status === 401) {
          setError(copy.errorAuth);
          await refreshAuth();
          return;
        }
        if (caught.code === "REVISION_CONFLICT") {
          saveKeyRef.current = null;
          setConflictOpen(true);
          return;
        }
        setError(
          copy[getAssetErrorKey(caught) as keyof typeof copy] as string,
        );
      } else {
        setError(copy.errorNetwork);
      }
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitCollection();
  }

  async function reloadFromServer() {
    if (!collectionId || pending) return;
    setPending(true);
    try {
      const detail = await fetchCollection(collectionId);
      applyDetail(detail, false);
      saveKeyRef.current = null;
      setError(null);
      setNotice(copy.collectionSavedNotice);
    } catch {
      setError(copy.errorNetwork);
    } finally {
      setPending(false);
    }
  }

  async function refreshCommunityState() {
    if (!collectionId) return;
    const detail = await fetchCollection(collectionId);
    setWorkDetail(detail);
    if (!dirty) {
      applyDetail(detail, false);
    }
  }

  async function saveAsNewCollection() {
    if (pending) return;
    if (!validateForm()) {
      setConflictOpen(false);
      return;
    }
    const body = buildPayload(true);
    const fingerprint = JSON.stringify(body);
    if (!saveKeyRef.current || saveKeyRef.current.fingerprint !== fingerprint) {
      saveKeyRef.current = { fingerprint, key: newAssetSubmissionKey() };
    }
    setPending(true);
    try {
      const result = await createCollection(body, saveKeyRef.current.key);
      saveKeyRef.current = null;
      setConflictOpen(false);
      router.replace(`/me/collections/${encodeURIComponent(result.id)}`);
      router.refresh();
    } catch (caught) {
      setConflictOpen(false);
      setError(
        caught instanceof AssetApiError
          ? (copy[getAssetErrorKey(caught) as keyof typeof copy] as string)
          : copy.errorNetwork,
      );
    } finally {
      setPending(false);
    }
  }

  if (gate === "loading" || authLoading || feature.loading) {
    return (
      <div className={view.page}>
        <main className={`shell ${view.main}`} aria-busy="true">
          <div className={view.loadingGrid}>
            <div className={view.skeleton} />
            <div className={view.skeleton} />
          </div>
        </main>
      </div>
    );
  }
  if (gate === "disabled") return <AssetsStateView kind="disabled" />;
  if (gate === "login") {
    return (
      <AssetsStateView
        kind="login"
        nextPath={
          collectionId
            ? `/me/collections/${collectionId}`
            : "/me/collections/new"
        }
      />
    );
  }
  if (gate === "notfound") return <AssetsStateView kind="unavailable" />;
  if (gate === "error") {
    return (
      <div className={view.page}>
        <main className={`shell ${view.main}`}>
          <section className={view.state}>
            <p role="alert">{copy.error}</p>
            <button
              type="button"
              className={ui.primary}
              onClick={() => setAttempt((value) => value + 1)}
            >
              {copy.retry}
            </button>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const parsedTags = parseTags(tagsText);
  return (
    <div className={view.page}>
      <main className={`shell ${view.main}`}>
        <header className={view.head}>
          <div>
            <div className={styles.crumbs}>
              <Link href="/me">{copy.space}</Link>
              <span aria-hidden>/</span>
              <span>{collectionId ? copy.collectionEditTitle : copy.collectionNewTitle}</span>
            </div>
            <span className={view.eyebrow}>{copy.privateOnly}</span>
            <h1 className={view.title}>
              {collectionId ? copy.collectionEditTitle : copy.collectionNewTitle}
            </h1>
            <p className={view.subtitle}>
              {collectionId
                ? copy.entriesCount.replace("{count}", String(entries.length))
                : copy.emptyCollectionDescription}
            </p>
          </div>
          <div className={view.actions}>
            {dirty ? <span className={ui.pill}>{copy.unsavedChanges}</span> : null}
            {collectionId ? (
              <button
                type="button"
                className={ui.ghost}
                onClick={() => setDeleteOpen(true)}
              >
                {copy.deleteCollectionTitle}
              </button>
            ) : null}
            <button
              type="submit"
              form="collection-editor-form"
              className={ui.primary}
              disabled={pending || !dirty}
            >
              {pending ? copy.savingCollection : copy.saveCollection}
            </button>
          </div>
        </header>

        {notice ? (
          <div className={styles.notice} role="status">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label={copy.close}
            >
              ×
            </button>
          </div>
        ) : null}

        {collectionId && workDetail ? (
          <WorkCommunityBar
            work={workDetail}
            onRefresh={refreshCommunityState}
            dirty={dirty}
          />
        ) : null}

        <form id="collection-editor-form" onSubmit={handleSubmit} noValidate>
          <section className={styles.metaCard} aria-labelledby="collection-meta-title">
            <h2 id="collection-meta-title" className={styles.sectionTitle}>
              {copy.collectionName}
            </h2>
            <div className={styles.metaGrid}>
              <div className={ui.field}>
                <label className={ui.label} htmlFor="collection-title">
                  {copy.collectionName}
                </label>
                <input
                  id="collection-title"
                  className={ui.input}
                  value={title}
                  maxLength={60}
                  placeholder={copy.collectionNamePlaceholder}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    markDirty();
                  }}
                />
              </div>
              <div className={ui.field}>
                <div className={ui.labelRow}>
                  <label className={ui.label} htmlFor="collection-tags">
                    {copy.collectionTags}
                  </label>
                  <span className={ui.optional}>{parsedTags.length}/5</span>
                </div>
                <input
                  id="collection-tags"
                  className={ui.input}
                  value={tagsText}
                  onChange={(event) => {
                    setTagsText(event.target.value);
                    markDirty();
                  }}
                  placeholder={copy.tagsPlaceholder}
                />
              </div>
              <div className={`${ui.field} ${styles.metaWide}`}>
                <div className={ui.labelRow}>
                  <label className={ui.label} htmlFor="collection-description">
                    {copy.collectionDescription}
                  </label>
                  <span className={ui.optional}>{description.length}/500</span>
                </div>
                <textarea
                  id="collection-description"
                  className={ui.textarea}
                  rows={2}
                  maxLength={500}
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    markDirty();
                  }}
                  placeholder={copy.collectionDescriptionPlaceholder}
                />
              </div>
            </div>
          </section>

          <div className={styles.editorGrid}>
            <section className={styles.entriesCard} aria-labelledby="collection-entries-title">
              <header className={styles.entriesHead}>
                <div>
                  <h2 id="collection-entries-title" className={styles.sectionTitle}>
                    {copy.entries}
                  </h2>
                  <p className={styles.entriesHint}>{copy.dragHandleHint}</p>
                </div>
                <span className={ui.pill}>
                  {copy.entriesCount.replace("{count}", String(entries.length))}
                </span>
              </header>

              {entries.length === 0 ? (
                <div className={styles.empty}>
                  <h3>{copy.emptyCollectionTitle}</h3>
                  <p>{copy.emptyCollectionDescription}</p>
                </div>
              ) : (
                <ol className={styles.entries}>
                  {entries.map((entry, index) => {
                    const displayTitle =
                      entry.target.kind === "effect"
                        ? moduleNames[entry.settings.target.slug] ??
                          entry.title
                        : entry.title;
                    const entryTargetLabel =
                      entry.target.kind === "effect"
                        ? copy.addEffect
                        : copy.addPreset;
                    return (
                      <li
                        key={entry.clientId}
                        data-entry-key={entry.clientId}
                        className={`${styles.entry} ${
                          draggingKey === entry.clientId ? styles.dragging : ""
                        }`}
                      >
                        <div className={styles.entrySide}>
                          <button
                            type="button"
                            className={styles.handle}
                            data-drag-handle
                            data-drag-key={entry.clientId}
                            aria-label={`${copy.dragHandle}: ${displayTitle}`}
                            title={copy.dragHandle}
                            onPointerDown={(event) =>
                              handlePointerDown(event, entry.clientId)
                            }
                            onPointerMove={handlePointerMove}
                            onPointerUp={endDrag}
                            onPointerCancel={endDrag}
                            onLostPointerCapture={endDrag}
                            onKeyDown={(event) =>
                              handleHandleKeyDown(event, entry, index)
                            }
                          >
                            <span aria-hidden>⠿</span>
                          </button>
                          <button
                            type="button"
                            className={styles.moveButton}
                            aria-label={`${copy.moveUp}: ${displayTitle}`}
                            title={copy.moveUp}
                            disabled={index === 0}
                            onClick={() => moveEntry(entry.clientId, index - 1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className={styles.moveButton}
                            aria-label={`${copy.moveDown}: ${displayTitle}`}
                            title={copy.moveDown}
                            disabled={index === entries.length - 1}
                            onClick={() => moveEntry(entry.clientId, index + 1)}
                          >
                            ↓
                          </button>
                        </div>

                        <div className={styles.entryBody}>
                          <div className={styles.entryHead}>
                            <div className={styles.entryTitleWrap}>
                              <span className={styles.entryIndex}>
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <div>
                                <strong className={styles.entryTitle}>
                                  {displayTitle}
                                </strong>
                                <div className={styles.entryTags}>
                                  <span>{entryTargetLabel}</span>
                                  {entry.target.kind === "preset" &&
                                  entry.target.presetVersionNumber ? (
                                    <span className={ui.pill}>
                                      v{entry.target.presetVersionNumber}
                                    </span>
                                  ) : null}
                                  {!entry.available ? (
                                    <span className={styles.unavailableTag}>
                                      {copy.unavailableEntry}
                                    </span>
                                  ) : null}
                                  {entry.updateAvailable ? (
                                    <span className={styles.updateTag}>
                                      {copy.updateAvailable}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                            <div className={styles.entryActions}>
                              {entry.updateAvailable &&
                              entry.available &&
                              entry.latestPresetVersion ? (
                                <button
                                  type="button"
                                  className={styles.inlineButton}
                                  disabled={updatingKey === entry.clientId}
                                  onClick={() => void useLatestVersion(entry)}
                                >
                                  {copy.useLatestVersion} v
                                  {entry.latestPresetVersion.number}
                                </button>
                              ) : null}
                              <button
                                type="button"
                                className={styles.removeButton}
                                onClick={() => {
                                  setEntries((current) =>
                                    current.filter(
                                      (item) => item.clientId !== entry.clientId,
                                    ),
                                  );
                                  markDirty();
                                }}
                              >
                                {copy.removeEntry}
                              </button>
                            </div>
                          </div>

                          {!entry.available ? (
                            <p className={styles.unavailableNote}>
                              {entry.unavailableReason === "PRESET_DELETED"
                                ? copy.unavailableDeleted
                                : copy.specUnavailableDescription}
                            </p>
                          ) : null}

                          <div className={styles.entryFields}>
                            <div className={ui.field}>
                              <label
                                className={ui.label}
                                htmlFor={`scene-${entry.clientId}`}
                              >
                                {copy.scene}
                              </label>
                              <input
                                id={`scene-${entry.clientId}`}
                                className={ui.input}
                                value={entry.scene}
                                maxLength={240}
                                placeholder={copy.scenePlaceholder}
                                onChange={(event) =>
                                  updateEntry(entry.clientId, {
                                    scene: event.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className={ui.field}>
                              <div className={ui.labelRow}>
                                <label
                                  className={ui.label}
                                  htmlFor={`note-${entry.clientId}`}
                                >
                                  {copy.privateNote}
                                </label>
                                {!entry.isNew ? (
                                  <button
                                    type="button"
                                    className={styles.noteSave}
                                    data-note-save
                                    disabled={
                                      !entry.noteDirty ||
                                      entry.noteStatus === "saving"
                                    }
                                    onClick={() => void saveNote(entry)}
                                  >
                                    {entry.noteStatus === "saving"
                                      ? copy.savingNote
                                      : copy.saveNote}
                                  </button>
                                ) : null}
                              </div>
                              <textarea
                                id={`note-${entry.clientId}`}
                                className={ui.textarea}
                                rows={2}
                                maxLength={2000}
                                value={entry.note}
                                disabled={entry.isNew}
                                placeholder={
                                  entry.isNew
                                    ? copy.noteAfterSave
                                    : copy.privateNotePlaceholder
                                }
                                onChange={(event) =>
                                  updateNoteDraft(entry.clientId, event.target.value)
                                }
                              />
                              <p className={ui.hint}>
                                {entry.noteStatus === "saved"
                                  ? copy.noteSaved
                                  : entry.noteStatus === "error"
                                    ? copy.errorNetwork
                                    : entry.isNew
                                      ? copy.noteAfterSave
                                      : copy.privateNoteHint}
                              </p>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            <aside className={styles.side}>
              <section className={styles.addCard} aria-labelledby="collection-add-title">
                <h2 id="collection-add-title" className={styles.sectionTitle}>
                  {copy.addToCollection}
                </h2>
                <div className={styles.targetTabs} role="group" aria-label={copy.targetLabel}>
                  <button
                    type="button"
                    aria-pressed={targetKind === "effect"}
                    onClick={() => {
                      setTargetKind("effect");
                      setAddError(null);
                    }}
                  >
                    {copy.addEffect}
                  </button>
                  <button
                    type="button"
                    aria-pressed={targetKind === "preset"}
                    onClick={() => {
                      setTargetKind("preset");
                      setAddError(null);
                    }}
                  >
                    {copy.addPreset}
                  </button>
                </div>

                {targetKind === "effect" ? (
                  <div className={ui.field}>
                    <label className={ui.label} htmlFor="collection-add-effect">
                      {copy.selectEffect}
                    </label>
                    <select
                      id="collection-add-effect"
                      className={ui.select}
                      value={effectSlug}
                      onChange={(event) => setEffectSlug(event.target.value)}
                    >
                      {sortedModules.map((module) => (
                        <option key={module.spec.slug} value={module.spec.slug}>
                          {module.spec.name[locale]}
                        </option>
                      ))}
                    </select>
                    <p className={ui.hint}>{copy.batchDescription}</p>
                  </div>
                ) : (
                  <>
                    <div className={ui.field}>
                      <label className={ui.label} htmlFor="collection-add-preset">
                        {copy.selectPreset}
                      </label>
                      <select
                        id="collection-add-preset"
                        className={ui.select}
                        value={presetId}
                        onChange={(event) => setPresetId(event.target.value)}
                        disabled={presets === null}
                      >
                        <option value="">{copy.selectPreset}</option>
                        {(presets ?? []).map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.title}
                          </option>
                        ))}
                      </select>
                      {presets && presets.length === 0 ? (
                        <p className={ui.hint}>{copy.noPresets}</p>
                      ) : null}
                    </div>
                    {presetDetail ? (
                      <div className={ui.field}>
                        <label className={ui.label} htmlFor="collection-add-version">
                          {copy.selectVersion}
                        </label>
                        <select
                          id="collection-add-version"
                          className={ui.select}
                          value={versionId}
                          onChange={(event) => setVersionId(event.target.value)}
                        >
                          {presetDetail.versions.map((version) => (
                            <option key={version.id} value={version.id}>
                              {copy.versionLabel.replace(
                                "{version}",
                                String(version.number),
                              )}{" "}
                              · {version.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}
                  </>
                )}

                {addError ? (
                  <p className={ui.error} role="alert">
                    {addError}
                  </p>
                ) : null}
                <button
                  type="button"
                  className={ui.secondary}
                  data-collection-add
                  disabled={
                    adding ||
                    entries.length >= 100 ||
                    (targetKind === "effect"
                      ? !effectSlug
                      : !presetDetail || !versionId)
                  }
                  onClick={() => void addEntry()}
                >
                  {adding ? copy.adding : copy.add}
                </button>
                <p className={ui.hint}>{copy.emptyCollectionNote}</p>
              </section>

              {error ? (
                <p className={`${ui.error} ${styles.formError}`} role="alert">
                  {error}
                </p>
              ) : null}
              <button
                type="button"
                className={`${ui.primary} ${styles.saveWide}`}
                disabled={pending || !dirty}
                onClick={() => void submitCollection()}
              >
                {pending ? copy.savingCollection : copy.saveCollection}
              </button>
            </aside>
          </div>
        </form>
      </main>
      <SiteFooter />

      <DeleteWorkDialog
        work={
          deleteOpen && collectionId
            ? {
                id: collectionId,
                kind: "collection",
                title: collectionTitle || title || copy.collectionEditTitle,
              }
            : null
        }
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => {
          setDeleteOpen(false);
          router.replace("/me");
        }}
      />

      <AssetModal
        open={conflictOpen}
        size="sm"
        title={copy.conflictTitle}
        description={copy.conflictCollection}
        onClose={() => setConflictOpen(false)}
        busy={pending}
        footer={
          <>
            <button
              type="button"
              className={ui.secondary}
              disabled={pending}
              onClick={() => void reloadFromServer()}
            >
              {copy.reloadFromServer}
            </button>
            <button
              type="button"
              className={ui.primary}
              disabled={pending}
              onClick={() => void saveAsNewCollection()}
            >
              {copy.saveAsNewCollection}
            </button>
          </>
        }
      >
        <p className={ui.hint}>{copy.dragHandleHint}</p>
      </AssetModal>
    </div>
  );
}
