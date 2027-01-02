export type AssetParamDefinition =
  | {
      key: string;
      kind: "number";
      min: number;
      max: number;
      step: number;
      default: number;
    }
  | {
      key: string;
      kind: "boolean";
      default: boolean;
    };

export type AssetSpecDefinition = {
  slug: string;
  specRef: string;
  runtimeRef: string;
  params: AssetParamDefinition[];
};

export type AssetParams = Record<string, number | boolean>;

export type PresetSnapshot = {
  target: {
    kind: "catalog";
    slug: string;
    specRef: string;
    runtimeRef: string | null;
  };
  params: AssetParams;
  stack: "auto" | "react" | "vanilla" | "gsap" | "vue";
  variant: "full" | "compact" | "retrofit";
  promptLang: "zh" | "en";
};

export type EntrySnapshot = PresetSnapshot & {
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
  setting: PresetSnapshot;
};

export type CollectionVersionSnapshot = {
  id: string;
  number: number;
  title: string;
  description: string;
  tags: string[];
  changeNote: string | null;
  createdAt: string;
  entries: CollectionEntrySnapshot[];
};

export type CollectionEntrySnapshot = {
  entryKey: string;
  position: number;
  target: {
    kind: "effect" | "preset";
    slug?: string;
    presetId?: string | null;
    presetVersionId?: string | null;
    presetVersionNumber?: number | null;
  };
  targetKey: string;
  title: string;
  scene: string;
  note: string;
  available: boolean;
  unavailableReason: string | null;
  settings: EntrySnapshot;
  latestPresetVersion?: { id: string; number: number } | null;
  updateAvailable?: boolean;
};
