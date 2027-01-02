import { API_ORIGIN } from "./auth";
import type { PromptLang, PromptStack, Variant } from "@/content/effects/types";
import type { PublicSourceLink } from "./community";

export type AssetParam =
  | {
      key: string;
      kind: "number";
      min: number;
      max: number;
      step: number;
      default: number;
    }
  | { key: string; kind: "boolean"; default: boolean };

export type AssetSpecInfo = {
  slug: string;
  specRef: string;
  runtimeRef: string;
  params: AssetParam[];
};

export type AssetParams = Record<string, number | boolean>;

export type PresetSetting = {
  target: {
    kind: "catalog";
    slug: string;
    specRef: string;
    runtimeRef: string | null;
  };
  params: AssetParams;
  stack: PromptStack;
  variant: Variant;
  promptLang: PromptLang;
};

export type EntrySnapshot = PresetSetting & {
  title: string;
  targetTitle?: string;
  presetId?: string;
  presetVersionId?: string;
  presetVersionNumber?: number;
};

export type PresetVersionSnapshot = {
  id: string;
  number: number;
  title: string;
  description: string;
  tags: string[];
  changeNote: string | null;
  createdAt: string;
  licenseRef?: string | null;
  sourceVersionId?: string | null;
  sourceLicenseRef?: string | null;
  rootRef?: string | null;
  setting: PresetSetting;
};

export type CurrentTarget = {
  available: boolean;
  slug: string;
  specRef: string | null;
  runtimeRef: string | null;
  params: AssetParam[] | null;
};

export type PresetWork = {
  id: string;
  kind: "preset";
  visibility: string;
  publishedVersionId?: string | null;
  publishedVersionNumber?: number | null;
  publishedVersionTitle?: string | null;
  publishedAt?: string | null;
  moderation?: string;
  moderationReason?: string | null;
  moderationAt?: string | null;
  hasUnpublishedChanges?: boolean;
  sourceChain?: PublicSourceLink[];
  revision: number;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  currentVersion: PresetVersionSnapshot;
  versions: PresetVersionSnapshot[];
  currentTarget: CurrentTarget;
};

export type CollectionEntryTarget = {
  kind: "effect" | "preset";
  slug?: string;
  presetId?: string | null;
  presetVersionId?: string | null;
  presetVersionNumber?: number | null;
};

export type CollectionEntrySnapshot = {
  entryKey: string;
  position: number;
  target: CollectionEntryTarget;
  targetKey: string;
  title: string;
  scene: string;
  note: string;
  available: boolean;
  unavailableReason: "PRESET_DELETED" | "EFFECT_UNAVAILABLE" | null;
  settings: EntrySnapshot;
  latestPresetVersion?: { id: string; number: number } | null;
  updateAvailable?: boolean;
};

export type CollectionVersion = {
  id: string;
  number: number;
  title: string;
  description: string;
  tags: string[];
  changeNote: string | null;
  createdAt: string;
  entries?: CollectionEntrySnapshot[];
};

export type CollectionWork = {
  id: string;
  kind: "collection";
  visibility: string;
  publishedVersionId?: string | null;
  publishedVersionNumber?: number | null;
  publishedVersionTitle?: string | null;
  publishedAt?: string | null;
  moderation?: string;
  moderationReason?: string | null;
  moderationAt?: string | null;
  hasUnpublishedChanges?: boolean;
  sourceChain?: PublicSourceLink[];
  revision: number;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  currentVersion: CollectionVersion & { entries: CollectionEntrySnapshot[] };
  versions: CollectionVersion[];
};

export type WorkDetail = PresetWork | CollectionWork;

export type WorkSummary = {
  id: string;
  kind: "preset" | "collection";
  visibility: string;
  publishedVersionId?: string | null;
  publishedVersionNumber?: number | null;
  moderation?: string;
  moderationReason?: string | null;
  hasUnpublishedChanges?: boolean;
  revision: number;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  versionId: string | null;
  versionNumber: number;
  targetSlug: string | null;
  specRef: string | null;
  stack: PromptStack | null;
  variant: Variant | null;
  promptLang: PromptLang | null;
  paramCount: number | null;
  entryCount: number | null;
  params: AssetParams | null;
};

export type WorkPage = {
  items: WorkSummary[];
  nextCursor: string | null;
};

export type CreatePresetInput = {
  title: string;
  description?: string;
  tags?: string[];
  target: { kind: "catalog"; slug: string; specRef: string };
  params: AssetParams;
  stack: PromptStack;
  variant: Variant;
  promptLang: PromptLang;
  addTo?: { collectionId: string; expectedRevision: number };
};

export type SaveVersionInput = Omit<CreatePresetInput, "addTo"> & {
  expectedRevision: number;
  changeNote?: string;
};

export type CollectionEntryInput = {
  entryKey?: string;
  target:
    | { kind: "effect"; slug: string }
    | { kind: "preset"; presetId: string; versionId?: string }
    | { kind: "placeholder" };
  scene?: string;
};

export type SaveCollectionInput = {
  title: string;
  description?: string;
  tags?: string[];
  entries: CollectionEntryInput[];
  changeNote?: string;
};

export type MutationResult = {
  id: string;
  kind: "preset" | "collection";
  visibility: string;
  revision: number;
  versionId?: string;
  versionNumber?: number;
  collection?: { id: string; revision: number; entryKey: string };
  restoredFromVersionId?: string;
  restoredFromVersionNumber?: number;
  sourceId?: string;
  sourceVersionId?: string;
};

export type DeleteImpact = {
  workId: string;
  kind: string;
  revision: number;
  title: string;
  affectedCollections: Array<{ id: string; title: string; entries: number }>;
  sharedLinks: string[];
};

const ASSET_BASE = API_ORIGIN + "/api";

export class AssetApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly data: Record<string, unknown>;

  constructor(status: number, code: string, data: Record<string, unknown> = {}) {
    super(code);
    this.name = "AssetApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

async function readAssetError(response: Response): Promise<AssetApiError> {
  let data: Record<string, unknown> = {};
  try {
    const body = (await response.json()) as Record<string, unknown>;
    if (body && typeof body === "object") data = body;
  } catch {
    // Keep a generic error when the proxy returns HTML or an empty body.
  }
  const message = data.message;
  const code = Array.isArray(message)
    ? String(message[0] ?? "REQUEST_FAILED")
    : typeof message === "string"
      ? message
      : "REQUEST_FAILED";
  return new AssetApiError(response.status, code, data);
}

async function assetFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(ASSET_BASE + path, {
    ...init,
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw await readAssetError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function jsonInit(method: string, body: unknown, key?: string): RequestInit {
  return {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: JSON.stringify(body),
  };
}

export function newAssetSubmissionKey(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function fetchAssetsConfig(): Promise<{
  assets: boolean;
  sharing?: boolean;
  community?: boolean;
}> {
  return assetFetch("/assets/config");
}

export function fetchAssetSpec(slug: string): Promise<AssetSpecInfo> {
  return assetFetch(`/assets/specs/${encodeURIComponent(slug)}`);
}

export function fetchWorks(
  kind?: "preset" | "collection",
  cursor?: string | null,
  limit = 20,
): Promise<WorkPage> {
  const query = new URLSearchParams();
  if (kind) query.set("kind", kind);
  if (cursor) query.set("cursor", cursor);
  query.set("limit", String(limit));
  return assetFetch(`/me/works?${query.toString()}`);
}

export function fetchPreset(id: string): Promise<PresetWork> {
  return assetFetch(`/me/presets/${encodeURIComponent(id)}`);
}

export function fetchCollection(id: string): Promise<CollectionWork> {
  return assetFetch(`/me/collections/${encodeURIComponent(id)}`);
}

export function createPreset(
  input: CreatePresetInput,
  key: string,
): Promise<MutationResult> {
  return assetFetch("/me/presets", jsonInit("POST", input, key));
}

export function savePresetVersion(
  id: string,
  input: SaveVersionInput,
  key: string,
): Promise<MutationResult> {
  return assetFetch(
    `/me/presets/${encodeURIComponent(id)}/versions`,
    jsonInit("POST", input, key),
  );
}

export function restorePresetVersion(
  id: string,
  versionId: string,
  expectedRevision: number,
  key: string,
): Promise<MutationResult> {
  return assetFetch(
    `/me/presets/${encodeURIComponent(id)}/versions/${encodeURIComponent(versionId)}/restore`,
    jsonInit("POST", { expectedRevision }, key),
  );
}

export function copyPreset(
  id: string,
  input: { title?: string; expectedRevision?: number },
  key: string,
): Promise<MutationResult> {
  return assetFetch(
    `/me/presets/${encodeURIComponent(id)}/copies`,
    jsonInit("POST", input, key),
  );
}

export function createCollection(
  input: SaveCollectionInput,
  key: string,
): Promise<MutationResult> {
  return assetFetch("/me/collections", jsonInit("POST", input, key));
}

export function saveCollectionVersion(
  id: string,
  input: SaveCollectionInput & { expectedRevision: number },
  key: string,
): Promise<MutationResult> {
  return assetFetch(
    `/me/collections/${encodeURIComponent(id)}/versions`,
    jsonInit("POST", input, key),
  );
}

export function addCollectionEntry(
  id: string,
  input: {
    expectedRevision: number;
    target:
      | { kind: "effect"; slug: string }
      | { kind: "preset"; presetId: string; versionId?: string };
    scene?: string;
  },
  key: string,
): Promise<MutationResult> {
  return assetFetch(
    `/me/collections/${encodeURIComponent(id)}/entries`,
    jsonInit("POST", input, key),
  );
}

export function deleteWork(
  id: string,
  expectedRevision: number,
): Promise<{ ok: boolean; id: string; kind: string }> {
  return assetFetch(
    `/me/works/${encodeURIComponent(id)}?expectedRevision=${expectedRevision}`,
    { method: "DELETE" },
  );
}

export function fetchImpact(id: string): Promise<DeleteImpact> {
  return assetFetch(`/me/works/${encodeURIComponent(id)}/impact`);
}

export function savePrivateNote(
  workId: string,
  entryKey: string,
  text: string,
): Promise<{ entryKey: string; text: string; updatedAt: string }> {
  return assetFetch(
    `/me/works/${encodeURIComponent(workId)}/notes/${encodeURIComponent(entryKey)}`,
    jsonInit("PUT", { text }),
  );
}

export function getAssetErrorKey(error: unknown): string {
  if (!(error instanceof AssetApiError)) return "errorNetwork";
  if (error.status === 401) return "errorAuth";
  if (error.status === 403 && error.code === "ASSETS_DISABLED") return "errorDisabled";
  if (error.status === 409) {
    if (error.code === "IDEMPOTENCY_CONFLICT") return "errorIdempotency";
    if (error.code === "DUPLICATE_ENTRY") return "errorDuplicate";
    if (error.code === "COLLECTION_LIMIT") return "errorLimit";
    if (error.code === "SPEC_CHANGED") return "errorSpecChanged";
    if (error.code === "REVISION_CONFLICT") return "errorConflict";
  }
  if (error.code === "INVALID_SETTINGS") return "errorInvalidSettings";
  if (error.code === "WORK_UNAVAILABLE" || error.code === "EFFECT_UNAVAILABLE") {
    return "errorUnavailable";
  }
  return "errorGeneric";
}
