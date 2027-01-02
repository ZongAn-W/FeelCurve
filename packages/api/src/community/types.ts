import type {
  AssetParamDefinition,
  AssetParams,
  PresetSnapshot,
} from "../assets/types";

export const REMIX_LICENSE = "fc-remix-attribution";
export const RESERVED_LICENSE = "all-rights-reserved";
export const LICENSE_REFS = [RESERVED_LICENSE, REMIX_LICENSE] as const;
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

export type PublicSetting = {
  target: {
    kind: "catalog";
    slug: string;
    specRef: string;
    runtimeRef: string | null;
  };
  params: AssetParams;
  stack: PresetSnapshot["stack"];
  variant: PresetSnapshot["variant"];
  promptLang: PresetSnapshot["promptLang"];
};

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

export type PublicPresetWork = PublicWorkSummary & {
  kind: "preset";
  setting: PublicSetting;
  changedFromDefaults: Array<{
    key: string;
    value: number | boolean;
    defaultValue: number | boolean;
  }>;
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

export type InternalPublicRecord =
  | {
      kind: "preset";
      workId: string;
      versionId: string;
      versionNumber: number;
      title: string;
      description: string;
      tags: string[];
      licenseRef: string;
      remixAllowed: boolean;
      publishedAt: Date;
      updatedAt: Date;
      author: PublicAuthor;
      sourceChain: PublicSourceLink[];
      setting: PublicSetting;
      spec: { slug: string; specRef: string; runtimeRef: string; params: AssetParamDefinition[] };
      sourceVersionId: string | null;
      sourceRootRef: string | null;
    }
  | {
      kind: "collection";
      workId: string;
      versionId: string;
      versionNumber: number;
      title: string;
      description: string;
      tags: string[];
      licenseRef: string;
      remixAllowed: boolean;
      publishedAt: Date;
      updatedAt: Date;
      author: PublicAuthor;
      sourceChain: PublicSourceLink[];
      sourceRootRef: string | null;
      entries: Array<{
        entryKey: string;
        title: string;
        scene: string;
        setting: PublicSetting;
        targetKind: "effect" | "preset";
        catalogSlug: string;
        targetWorkId: string | null;
        targetPresetVersionId: string | null;
        targetVersionRef: string;
        targetKey: string;
        targetTitle: string;
        settingsSnapshot: string;
      }>;
    };
