import { API_ORIGIN } from "./auth";
import type { AssetParams, PresetSetting } from "./assets";

export const REMIX_LICENSE = "fc-remix-attribution";
export const RESERVED_LICENSE = "all-rights-reserved";
export const COVER_KEYS = ["none", "aurora", "dune", "grid", "ink"] as const;
export type CoverKey = (typeof COVER_KEYS)[number];

export type PublicAuthor = {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
};

export type PublicSourceLink = {
  available: boolean;
  kind?: "preset" | "collection";
  workId?: string;
  handle?: string;
  displayName?: string;
  title?: string;
  versionNumber?: number;
  licenseRef?: string | null;
};

export type PublicSetting = PresetSetting;

export type PublicWorkSummary = {
  id: string;
  kind: "preset" | "collection";
  title: string;
  description: string;
  tags: string[];
  versionNumber: number;
  licenseRef: string;
  remixAllowed: boolean;
  publishedAt: string;
  updatedAt: string;
  author: PublicAuthor;
  source: PublicSourceLink | null;
  sourceChain: PublicSourceLink[];
  itemCount: number | null;
};

export type ChangedParam = {
  key: string;
  value: number | boolean;
  defaultValue: number | boolean;
};

export type PublicPresetWork = PublicWorkSummary & {
  kind: "preset";
  setting: PublicSetting;
  changedFromDefaults: ChangedParam[];
};

export type PublicCollectionEntry = {
  key: string;
  title: string;
  scene: string;
  setting: PublicSetting;
};

export type PublicCollectionWork = PublicWorkSummary & {
  kind: "collection";
  entries: PublicCollectionEntry[];
};

export type PublicWork = PublicPresetWork | PublicCollectionWork;

export type PublicProfile = {
  handle: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  coverKey: CoverKey;
  links: { githubUrl: string | null; websiteUrl: string | null };
  workCount: number;
  works: PublicWorkSummary[];
};

export type SharedWorkView = {
  mode: "share";
  kind: "preset" | "collection";
  title: string;
  description: string;
  tags: string[];
  versionNumber: number;
  expiresAt: string;
  canCopyPrompt: true;
  canSaveToSpace: false;
  canRemix: false;
  setting?: PublicSetting;
  entries?: PublicCollectionEntry[];
};

export type MyProfile = {
  id: string;
  handle: string;
  displayName: string | null;
  bio: string;
  coverKey: CoverKey;
  githubUrl: string | null;
  websiteUrl: string | null;
  useAccountAvatar: boolean;
  accountAvatarUrl: string | null;
  status: string;
  revision: number;
  closedAt: string | null;
  publicWorkCount: number;
  activeShareCount: number;
};

export type MyProfileResponse = { profile: MyProfile | null };

export type ProfileImpact = {
  profileRevision: number;
  publicWorks: Array<{ id: string; kind: string; title: string }>;
  unlistedWorks: Array<{ id: string; kind: string; title: string }>;
  activeShares: number;
  shareExpiresAt: string | null;
};

export type SaveProfileInput = {
  handle?: string;
  displayName?: string | null;
  bio?: string;
  coverKey?: CoverKey;
  githubUrl?: string | null;
  websiteUrl?: string | null;
  useAccountAvatar?: boolean;
  expectedRevision?: number;
};

export type PublishBlocker = {
  code: string;
  entryKey?: string;
  position?: number;
};

export type PublishPreview = {
  workId: string;
  kind: "preset" | "collection";
  title: string;
  versionId: string;
  versionNumber: number;
  revision: number;
  visibility: string;
  publishedVersionId: string | null;
  moderation: string;
  moderationReason: string | null;
  hasSource: boolean;
  changeNote: string | null;
  licenseRef: string | null;
  remixAllowed: boolean;
  sourceChain: PublicSourceLink[];
  profileHandle: string | null;
  blockers: PublishBlocker[];
  eligible: boolean;
  publicPath: string;
};

export type PublishInput = {
  versionId?: string;
  expectedRevision: number;
  licenseRef: typeof REMIX_LICENSE | typeof RESERVED_LICENSE;
  changeNote?: string;
  confirm: true;
};

export type PublishResult = {
  id: string;
  kind: "preset" | "collection";
  visibility: "public";
  revision: number;
  versionId: string;
  versionNumber: number;
  publishedAt: string;
  licenseRef: string;
  remixAllowed: boolean;
  publicPath: string;
};

export type ShareItem = {
  id: string;
  versionId: string;
  versionNumber: number;
  versionTitle: string;
  status: "active" | "expired" | "revoked";
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
  lastResolvedAt: string | null;
  approvedEntries: Array<{
    entryKey: string;
    approvedVersionId: string | null;
    revokedAt: null;
  }>;
  revokedEntries: Array<{
    entryKey: string;
    approvedVersionId: string | null;
    revokedAt: string | null;
  }>;
};

export type ShareList = {
  visibility: string;
  revision: number;
  items: ShareItem[];
};

export type CreatedShare = {
  id: string;
  token: string;
  path: string;
  expiresAt: string;
  createdAt?: string;
  versionId?: string;
  versionNumber?: number;
  workId?: string;
  workVisibility?: string;
  workRevision?: number;
  approvedEntryKeys?: string[];
};

export type CopyResult = {
  id: string;
  kind: "preset" | "collection";
  visibility: "private";
  revision: number;
  versionId: string;
  versionNumber: number;
  sourceId: string;
  sourceVersionId: string;
  sourceVersionNumber?: number;
  remixAllowed?: boolean;
  entryCount?: number;
};

export type WorkAppeal = {
  id: string;
  workId: string;
  message: string;
  status: "open" | "accepted" | "rejected";
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
};

export type MyReport = {
  id: string;
  receiptNo: string;
  workId: string;
  versionId: string | null;
  category: string;
  details: string;
  status: string;
  resolution: string | null;
  createdAt: string;
  resolvedAt: string | null;
};

const COMMUNITY_BASE = API_ORIGIN + "/api";

export class CommunityApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly data: Record<string, unknown>;

  constructor(status: number, code: string, data: Record<string, unknown> = {}) {
    super(code);
    this.name = "CommunityApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

async function readCommunityError(response: Response): Promise<CommunityApiError> {
  let data: Record<string, unknown> = {};
  try {
    const body = (await response.json()) as Record<string, unknown>;
    if (body && typeof body === "object") data = body;
  } catch {
    // HTML error pages from a proxy fall back to a generic code.
  }
  const message = data.message;
  const code = Array.isArray(message)
    ? String(message[0] ?? "REQUEST_FAILED")
    : typeof message === "string"
      ? message
      : "REQUEST_FAILED";
  return new CommunityApiError(response.status, code, data);
}

async function communityFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(COMMUNITY_BASE + path, {
    ...init,
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw await readCommunityError(response);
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

export function newSubmissionKey(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ---------------------------------------------------------------------------
// Identity and profiles
// ---------------------------------------------------------------------------

export function fetchMyProfile(): Promise<MyProfileResponse> {
  return communityFetch("/me/profile");
}

export function saveMyProfile(input: SaveProfileInput): Promise<MyProfileResponse> {
  return communityFetch("/me/profile", jsonInit("PUT", input));
}

export function fetchProfileImpact(): Promise<ProfileImpact> {
  return communityFetch("/me/profile/impact");
}

export function closeMyProfile(
  expectedRevision: number,
): Promise<MyProfileResponse> {
  return communityFetch(
    "/me/profile/close",
    jsonInit("POST", { expectedRevision, confirm: true }),
  );
}

export function reopenMyProfile(
  expectedRevision: number,
): Promise<MyProfileResponse> {
  return communityFetch(
    "/me/profile/reopen",
    jsonInit("POST", { expectedRevision }),
  );
}

export function fetchPublicProfile(handle: string): Promise<PublicProfile> {
  return communityFetch(`/profiles/${encodeURIComponent(handle)}`);
}

// ---------------------------------------------------------------------------
// Publishing, withdrawal and sharing
// ---------------------------------------------------------------------------

export function fetchPublishPreview(
  workId: string,
  versionId?: string,
): Promise<PublishPreview> {
  const query = versionId ? `?versionId=${encodeURIComponent(versionId)}` : "";
  return communityFetch(
    `/me/works/${encodeURIComponent(workId)}/publish-preview${query}`,
  );
}

export function publishWork(
  workId: string,
  input: PublishInput,
  key: string,
): Promise<PublishResult> {
  return communityFetch(
    `/me/works/${encodeURIComponent(workId)}/publish`,
    jsonInit("POST", input, key),
  );
}

export function withdrawWork(
  workId: string,
  expectedRevision: number,
): Promise<{ id: string; visibility: "private"; revision: number; withdrawnAt: string }> {
  return communityFetch(
    `/me/works/${encodeURIComponent(workId)}/withdraw`,
    jsonInit("POST", { expectedRevision }),
  );
}

export function fetchWorkShares(workId: string): Promise<ShareList> {
  return communityFetch(`/me/works/${encodeURIComponent(workId)}/shares`);
}

export function createWorkShare(
  workId: string,
  input: { versionId?: string; expiresInDays: 1 | 7 | 30; entryKeys?: string[] },
): Promise<CreatedShare> {
  return communityFetch(
    `/me/works/${encodeURIComponent(workId)}/shares`,
    jsonInit("POST", input),
  );
}

export function rotateWorkShare(
  shareId: string,
  input: { expiresInDays?: 1 | 7 | 30 },
): Promise<CreatedShare> {
  return communityFetch(
    `/me/shares/${encodeURIComponent(shareId)}/rotate`,
    jsonInit("POST", input),
  );
}

export function revokeWorkShare(shareId: string): Promise<{ ok: boolean }> {
  return communityFetch(`/me/shares/${encodeURIComponent(shareId)}`, {
    method: "DELETE",
  });
}

export function revokeShareEntry(
  shareId: string,
  entryKey: string,
): Promise<{ ok: boolean }> {
  return communityFetch(
    `/me/shares/${encodeURIComponent(shareId)}/entries/${encodeURIComponent(entryKey)}`,
    { method: "DELETE" },
  );
}

export function resolveWorkShare(token: string): Promise<SharedWorkView> {
  return communityFetch("/shares/resolve", jsonInit("POST", { token }));
}

// ---------------------------------------------------------------------------
// Public reads, copies and reports
// ---------------------------------------------------------------------------

export function fetchPublicWorks(
  kind?: "preset" | "collection",
  cursor?: string | null,
  limit = 18,
): Promise<{ items: PublicWorkSummary[]; nextCursor: string | null }> {
  const query = new URLSearchParams();
  if (kind) query.set("kind", kind);
  if (cursor) query.set("cursor", cursor);
  query.set("limit", String(limit));
  return communityFetch(`/works?${query.toString()}`);
}

export function fetchPublicWork(id: string): Promise<PublicWork> {
  return communityFetch(`/works/${encodeURIComponent(id)}`);
}

export function copyPublicWork(
  workId: string,
  input: { title?: string },
  key: string,
): Promise<CopyResult> {
  return communityFetch(
    `/works/${encodeURIComponent(workId)}/copies`,
    jsonInit("POST", input, key),
  );
}

export function reportPublicWork(
  workId: string,
  input: { category: string; details: string; versionId?: string },
): Promise<{ id: string; receiptNo: string; status: string; createdAt: string }> {
  return communityFetch(
    `/works/${encodeURIComponent(workId)}/reports`,
    jsonInit("POST", input),
  );
}

export function fetchMyReports(): Promise<{ items: MyReport[] }> {
  return communityFetch("/me/reports");
}

// ---------------------------------------------------------------------------
// Author appeals
// ---------------------------------------------------------------------------

export function fetchWorkAppeals(workId: string): Promise<{ items: WorkAppeal[] }> {
  return communityFetch(`/me/works/${encodeURIComponent(workId)}/appeals`);
}

export function createWorkAppeal(
  workId: string,
  message: string,
): Promise<{ id: string; workId: string; status: string; createdAt: string }> {
  return communityFetch(
    `/me/works/${encodeURIComponent(workId)}/appeals`,
    jsonInit("POST", { message }),
  );
}

export function errorMessageKey(error: unknown): string {
  if (!(error instanceof CommunityApiError)) return "errorNetwork";
  if (error.status === 401) return "errorAuth";
  if (error.status === 403 && error.code === "REMIX_NOT_ALLOWED") {
    return "errorRemixNotAllowed";
  }
  if (error.status === 403 && error.code === "SHARING_DISABLED") {
    return "errorSharingDisabled";
  }
  if (error.status === 403 && error.code === "COMMUNITY_DISABLED") {
    return "errorCommunityDisabled";
  }
  if (error.status === 409) {
    if (error.code === "HANDLE_TAKEN") return "errorHandleTaken";
    if (error.code === "HANDLE_RESERVED") return "errorHandleReserved";
    if (error.code === "HANDLE_IMMUTABLE") return "errorHandleImmutable";
    if (error.code === "REVISION_CONFLICT") return "errorConflict";
    if (error.code === "PROFILE_REQUIRED") return "errorProfileRequired";
    if (error.code === "NON_PUBLIC_ENTRIES") return "errorNonPublicEntries";
    if (error.code === "CHANGE_NOTE_REQUIRED") return "errorChangeNote";
    if (error.code === "MODERATION_BLOCKED") return "errorModeration";
    if (error.code === "APPEAL_PENDING") return "errorAppealPending";
    if (error.code === "SHARE_REVOKED") return "errorShareRevoked";
    if (error.code === "WORK_IS_PUBLIC") return "errorWorkIsPublic";
  }
  if (error.status === 404 || error.code === "WORK_UNAVAILABLE") {
    return "errorUnavailable";
  }
  if (error.code === "INVALID_INPUT") return "errorInvalid";
  return "errorGeneric";
}
