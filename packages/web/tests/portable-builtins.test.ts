import { test } from "node:test";
import assert from "node:assert/strict";
import { livePromptModules } from "../content/effects/prompt-modules";
import { defaultParams } from "../content/effects/types";
import { exportPromptData } from "../scripts/portable-prompts";
import { portablePrompt, portableRows } from "../lib/portable-prompt";
import { portablePromptSchema } from "../../api/src/catalog/prompt-data";
import { runtimeModules } from "../lib/catalog-runtime";

test("all source prompt builders either expose their instructions or have a portable representation", () => {
  const special = livePromptModules.filter((m) => !("instructions" in m.buildPrompt));
  assert.deepEqual(
    special.map((m) => m.spec.slug),
    [
      "magnetic-button",
      "spotlight-card",
      "staggered-text",
      "liquid-glass-button",
      "submit-button",
      "jelly-toggle",
      "hold-to-delete",
      "animated-number",
      "digit-roller",
      "skeleton-shimmer",
      "stagger-list",
      "toast-exit",
      "nav-indicator",
      "modal-entrance",
      "theme-reveal",
    ],
  );
});
test("serialized magnetic prompt preserves coupled switches, pasted code, and computed spec rows", () => {
  const m = livePromptModules.find((m) => m.spec.slug === "magnetic-button")!;
  const data = JSON.parse(JSON.stringify(exportPromptData(m)));
  const params = { ...defaultParams(m.spec), pull: 0, radius: 135, glow: true };
  for (const lang of ["zh", "en"] as const) {
    assert.deepEqual(portableRows(data, params, lang), m.spec.extraRows!(params, lang));
    for (const existingSource of ["", "const button = '\x60\x60\x60\x60';\n\n", "Example\n⟦source⟧"]) {
      const args = { params, stack: "react" as const, lang, variant: "retrofit" as const, existingSource };
      assert.equal(portablePrompt(data, args), m.buildPrompt(args));
    }
  }
  data.blocks[0][0] = 999999;
  assert.equal(portablePromptSchema.safeParse(data).success, false);
});
test("catalog card selection uses the migrated package without mutating the original", () => {
  const m = livePromptModules[0];
  const list = runtimeModules({
    initialized: true,
    featured: [],
    items: [{ slug: m.spec.slug, content: null, previewPackage: "pkg1" }],
  });
  assert.equal(list[0].spec.previewPackage, "pkg1");
  assert.equal(m.spec.previewPackage, undefined);
});
