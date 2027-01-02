import assert from "node:assert/strict";
import test from "node:test";
import { magneticButtonSpec } from "../content/effects/magnetic-button/spec";
import type { AssetSpecInfo, PresetSetting } from "../lib/assets";
import {
  assessPresetRestore,
  clearPendingAssetAction,
  savePendingAssetAction,
  takePendingAssetAction,
} from "../lib/asset-restore";
import { isTrackablePath, normalizeTrackedPath } from "../lib/page-analytics";
import { safeNextPath } from "../lib/safe-next";

const PARAMS = {
  radius: 140,
  pull: 8,
  stiffness: 260,
  damping: 20,
  scale: 1.03,
  glow: false,
};

const specInfo: AssetSpecInfo = {
  slug: "magnetic-button",
  specRef: "spec_current",
  runtimeRef: "builtin:magnetic-button",
  params: magneticButtonSpec.params.map((param) =>
    param.kind === "number"
      ? {
          key: param.key,
          kind: "number" as const,
          min: param.min,
          max: param.max,
          step: param.step,
          default: param.default,
        }
      : {
          key: param.key,
          kind: "boolean" as const,
          default: param.default,
        },
  ),
};

function setting(patch: Partial<PresetSetting> = {}): PresetSetting {
  return {
    target: {
      kind: "catalog",
      slug: "magnetic-button",
      specRef: "spec_current",
      runtimeRef: "builtin:magnetic-button",
    },
    params: { ...PARAMS },
    stack: "vue",
    variant: "compact",
    promptLang: "zh",
    ...patch,
  };
}

test("saved presets restore all values and default-only changes stay compatible", () => {
  const health = assessPresetRestore(setting(), specInfo, specInfo.runtimeRef);
  assert.equal(health.available, true);
  assert.equal(health.needsRepair, false);
  assert.equal(health.compatible, true);
  assert.equal(health.specChanged, false);
  assert.deepEqual(health.params, PARAMS);
});

test("added parameters use defaults and are reported without blocking copy", () => {
  const params = { ...PARAMS } as Record<string, number | boolean>;
  delete params.glow;
  const health = assessPresetRestore(
    setting({ params }),
    { ...specInfo, specRef: "spec_new" },
    specInfo.runtimeRef,
  );
  assert.equal(health.needsRepair, false);
  assert.equal(health.specChanged, true);
  assert.deepEqual(health.addedKeys, ["glow"]);
  assert.equal(health.params.glow, true);
  assert.ok(health.issues.some((issue) => issue.code === "missing"));
});

test("invalid old values are proposed but never silently accepted", () => {
  const health = assessPresetRestore(
    setting({
      params: {
        ...PARAMS,
        radius: 999,
        scale: 1.031,
        glow: "false" as unknown as boolean,
        obsolete: 7,
      },
    }),
    specInfo,
    specInfo.runtimeRef,
  );
  assert.equal(health.needsRepair, true);
  assert.equal(health.compatible, false);
  assert.equal(health.params.radius, 220);
  assert.equal(health.params.scale, 1.03);
  assert.equal(health.params.glow, true);
  assert.equal("obsolete" in health.params, false);
  assert.deepEqual(
    health.issues.map((issue) => [issue.key, issue.code]),
    [
      ["obsolete", "unknown"],
      ["radius", "max"],
      ["scale", "step"],
      ["glow", "type"],
    ],
  );
  // The original snapshot is untouched for comparison and history.
  assert.equal(health.params.radius, 220);
});

test("runtime changes are noted and a missing live spec is unavailable", () => {
  const runtimeChanged = assessPresetRestore(
    setting(),
    specInfo,
    "catalog:new-package",
  );
  assert.equal(runtimeChanged.runtimeChanged, true);
  assert.equal(runtimeChanged.needsRepair, false);
  const unavailable = assessPresetRestore(setting(), null);
  assert.equal(unavailable.available, false);
  assert.equal(unavailable.compatible, false);
});

test("pending login actions expire, are single-use, and never carry retrofit source", () => {
  const values = new Map<string, string>();
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    clear: () => void values.clear(),
    key: () => null,
    length: 0,
  } satisfies Storage;
  const previous = (globalThis as { window?: unknown }).window;
  Object.defineProperty(globalThis, "window", {
    value: { sessionStorage: store },
    configurable: true,
  });
  try {
    clearPendingAssetAction();
    savePendingAssetAction({
      intent: "save",
      slug: "magnetic-button",
      params: PARAMS,
      stack: "vue",
      variant: "compact",
      promptLang: "zh",
      title: "后台 · 轻吸附",
      description: "提交反馈",
      tags: ["后台"],
      existingSource: "SECRET_SOURCE" as never,
    } as never);
    assert.equal(JSON.stringify([...values.values()]).includes("SECRET_SOURCE"), false);
    const now = Date.now();
    assert.equal(takePendingAssetAction("spotlight-card", now + 1), null);
    const action = takePendingAssetAction("magnetic-button", now + 1);
    assert.equal(action?.title, "后台 · 轻吸附");
    assert.deepEqual(action?.params, PARAMS);
    assert.equal(takePendingAssetAction("magnetic-button", now + 2), null);

    savePendingAssetAction({
      intent: "add",
      slug: "magnetic-button",
      params: PARAMS,
      stack: "vue",
      variant: "compact",
      promptLang: "zh",
    });
    // Allow for a few milliseconds between capturing `now` and writing the action.
    assert.equal(takePendingAssetAction("magnetic-button", now + 15 * 60 * 1000 + 60_000), null);
    assert.equal(values.size, 0);
  } finally {
    if (previous === undefined) delete (globalThis as { window?: unknown }).window;
    else {
      Object.defineProperty(globalThis, "window", {
        value: previous,
        configurable: true,
      });
    }
  }
});

test("login return paths reject external, looping, and unsafe targets", () => {
  assert.equal(
    safeNextPath("/effects/magnetic-button?radius=140&stack=vue#prompt"),
    "/effects/magnetic-button?radius=140&stack=vue#prompt",
  );
  assert.equal(safeNextPath("/me/presets/pre_1"), "/me/presets/pre_1");
  for (const value of [
    "https://evil.example/",
    "//evil.example/",
    "/\\evil.example",
    "/login?next=/effects",
    "/register",
    "/forgot-password",
    "/api/me/presets",
    "/auth/github",
    "javascript:alert(1)",
    "",
  ]) {
    assert.equal(safeNextPath(value), "/", value);
  }
});

test("private space paths are excluded from first-party page analytics", () => {
  assert.equal(isTrackablePath("/me"), false);
  assert.equal(isTrackablePath("/me/presets/pre_1"), false);
  assert.equal(isTrackablePath("/me/collections/col_1"), false);
  assert.equal(normalizeTrackedPath("/me?tab=presets"), null);
  assert.equal(isTrackablePath("/favorites"), true);
  assert.equal(isTrackablePath("/effects/magnetic-button"), true);
});
