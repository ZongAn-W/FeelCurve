import type { Params, PromptLang, PromptStack, Variant } from "@/content/effects/types";
import type {
  AssetParam,
  AssetParams,
  AssetSpecInfo,
  PresetSetting,
} from "./assets";

export type RestoreIssue = {
  key: string;
  code: "missing" | "unknown" | "type" | "non_finite" | "min" | "max" | "step";
  value?: number | boolean | null;
  suggested: number | boolean | null;
};

export type RestoreHealth = {
  available: boolean;
  specChanged: boolean;
  runtimeChanged: boolean;
  compatible: boolean;
  needsRepair: boolean;
  addedKeys: string[];
  issues: RestoreIssue[];
  params: Params;
};

function suggestedNumber(
  param: Extract<AssetParam, { kind: "number" }>,
  value: unknown,
): number {
  const raw =
    typeof value === "number" && Number.isFinite(value)
      ? value
      : param.default;
  const snapped =
    Math.round((raw - param.min) / param.step) * param.step + param.min;
  const clamped = Math.min(Math.max(snapped, param.min), param.max);
  return Number(clamped.toFixed(8));
}

/**
 * Compare an immutable saved snapshot with the current live spec. Invalid old
 * values are never silently truncated: the resolved demo params use the
 * suggestion, the UI shows both values, and copy stays locked until confirmed.
 */
export function assessPresetRestore(
  saved: PresetSetting,
  currentSpec: AssetSpecInfo | null,
  currentRuntimeRef?: string | null,
): RestoreHealth {
  if (!currentSpec) {
    return {
      available: false,
      specChanged: false,
      runtimeChanged: false,
      compatible: false,
      needsRepair: false,
      addedKeys: [],
      issues: [],
      params: { ...saved.params } as Params,
    };
  }
  const issues: RestoreIssue[] = [];
  const addedKeys: string[] = [];
  const params: Params = {};
  const known = new Set(currentSpec.params.map((param) => param.key));
  for (const [key, value] of Object.entries(saved.params)) {
    if (!known.has(key)) {
      issues.push({ key, code: "unknown", value, suggested: null });
    }
  }
  for (const param of currentSpec.params) {
    if (!(param.key in saved.params)) {
      issues.push({
        key: param.key,
        code: "missing",
        suggested: param.default,
      });
      addedKeys.push(param.key);
      params[param.key] = param.default;
      continue;
    }
    const value = saved.params[param.key];
    if (param.kind === "boolean") {
      if (typeof value === "boolean") {
        params[param.key] = value;
      } else {
        issues.push({
          key: param.key,
          code: "type",
          value: typeof value === "number" ? value : null,
          suggested: param.default,
        });
        params[param.key] = param.default;
      }
      continue;
    }
    if (typeof value !== "number" || !Number.isFinite(value)) {
      const suggested = suggestedNumber(param, value);
      issues.push({
        key: param.key,
        code: typeof value !== "number" ? "type" : "non_finite",
        value: typeof value === "boolean" ? value : Number.isFinite(value) ? value : null,
        suggested,
      });
      params[param.key] = suggested;
      continue;
    }
    const suggested = suggestedNumber(param, value);
    if (value < param.min) {
      issues.push({ key: param.key, code: "min", value, suggested });
      params[param.key] = suggested;
    } else if (value > param.max) {
      issues.push({ key: param.key, code: "max", value, suggested });
      params[param.key] = suggested;
    } else {
      const steps = (value - param.min) / param.step;
      if (Math.abs(steps - Math.round(steps)) > 1e-7) {
        issues.push({ key: param.key, code: "step", value, suggested });
        params[param.key] = suggested;
      } else {
        params[param.key] = value;
      }
    }
  }
  const needsRepair = issues.some((issue) => issue.code !== "missing");
  const specChanged = saved.target.specRef !== currentSpec.specRef;
  const runtimeChanged = Boolean(
    saved.target.runtimeRef &&
      currentRuntimeRef &&
      saved.target.runtimeRef !== currentRuntimeRef,
  );
  return {
    available: true,
    specChanged,
    runtimeChanged,
    compatible: !needsRepair,
    needsRepair,
    addedKeys,
    issues,
    params,
  };
}

export type PendingAssetAction = {
  intent: "save" | "add";
  slug: string;
  params: AssetParams;
  stack: PromptStack;
  variant: Variant;
  promptLang: PromptLang;
  title?: string;
  description?: string;
  tags?: string[];
};

const PENDING_KEY = "fc-asset-pending-v1";
const PENDING_TTL_MS = 15 * 60 * 1000;
const STACKS = ["auto", "react", "vanilla", "gsap", "vue"];
const VARIANTS = ["full", "compact", "retrofit"];

function storage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function clearPendingAssetAction(): void {
  storage()?.removeItem(PENDING_KEY);
}

export function savePendingAssetAction(action: PendingAssetAction): void {
  // Copy only explicit fields so callers cannot accidentally persist source
  // code, secrets, or unrelated workbench state in session storage.
  const params: AssetParams = {};
  for (const [key, value] of Object.entries(action.params)) {
    if (typeof value === "boolean") params[key] = value;
    else if (typeof value === "number" && Number.isFinite(value)) params[key] = value;
  }
  const safeAction: PendingAssetAction = {
    intent: action.intent === "add" ? "add" : "save",
    slug: action.slug,
    params,
    stack: STACKS.includes(action.stack) ? action.stack : "react",
    variant: VARIANTS.includes(action.variant) ? action.variant : "full",
    promptLang: action.promptLang === "en" ? "en" : "zh",
    ...(typeof action.title === "string"
      ? { title: action.title.slice(0, 60) }
      : {}),
    ...(typeof action.description === "string"
      ? { description: action.description.slice(0, 500) }
      : {}),
    ...(Array.isArray(action.tags)
      ? {
          tags: action.tags
            .filter((tag): tag is string => typeof tag === "string")
            .slice(0, 5),
        }
      : {}),
  };
  try {
    storage()?.setItem(
      PENDING_KEY,
      JSON.stringify({
        schema: 1,
        expiresAt: Date.now() + PENDING_TTL_MS,
        action: safeAction,
      }),
    );
  } catch {
    // Session storage can be unavailable in private browsing. The URL state
    // still restores the settings, but the form will need to be reopened.
  }
}

export function takePendingAssetAction(
  slug: string,
  now = Date.now(),
): PendingAssetAction | null {
  const store = storage();
  if (!store) return null;
  const raw = store.getItem(PENDING_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {
      schema?: unknown;
      expiresAt?: unknown;
      action?: Partial<PendingAssetAction>;
    };
    if (
      parsed.schema !== 1 ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= now
    ) {
      store.removeItem(PENDING_KEY);
      return null;
    }
    const action = parsed.action;
    if (
      !action ||
      (action.intent !== "save" && action.intent !== "add") ||
      action.slug !== slug ||
      !action.params ||
      typeof action.params !== "object" ||
      !STACKS.includes(String(action.stack)) ||
      !VARIANTS.includes(String(action.variant)) ||
      (action.promptLang !== "zh" && action.promptLang !== "en")
    ) {
      return null;
    }
    for (const value of Object.values(action.params)) {
      if (typeof value !== "number" && typeof value !== "boolean") return null;
      if (typeof value === "number" && !Number.isFinite(value)) return null;
    }
    store.removeItem(PENDING_KEY);
    return {
      intent: action.intent,
      slug: action.slug,
      params: action.params as AssetParams,
      stack: action.stack as PromptStack,
      variant: action.variant as Variant,
      promptLang: action.promptLang as PromptLang,
      title:
        typeof action.title === "string"
          ? action.title.slice(0, 60)
          : undefined,
      description:
        typeof action.description === "string"
          ? action.description.slice(0, 500)
          : undefined,
      tags: Array.isArray(action.tags)
        ? action.tags
            .filter((tag): tag is string => typeof tag === "string")
            .slice(0, 5)
        : undefined,
    };
  } catch {
    store.removeItem(PENDING_KEY);
    return null;
  }
}
