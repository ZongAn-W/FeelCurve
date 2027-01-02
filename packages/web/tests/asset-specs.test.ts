import assert from "node:assert/strict";
import test from "node:test";
import { BUILTIN_ASSET_SPECS } from "../../api/src/assets/builtin-specs.generated";
import { computeSpecRef } from "../../api/src/assets/spec-ref";
import { livePromptModules } from "../content/effects/prompt-modules";

test("API project spec registry matches the web effects registry", () => {
  assert.equal(Object.keys(BUILTIN_ASSET_SPECS).length, livePromptModules.length);
  for (const { spec } of livePromptModules) {
    const registered = BUILTIN_ASSET_SPECS[spec.slug];
    assert.ok(registered, `missing ${spec.slug}`);
    assert.equal(registered.specRef, computeSpecRef(registered.params));
    assert.deepEqual(
      registered.params,
      spec.params.map((param) =>
        param.kind === "number"
          ? {
              key: param.key,
              kind: "number",
              min: param.min,
              max: param.max,
              step: param.step,
              default: param.default,
            }
          : {
              key: param.key,
              kind: "boolean",
              default: param.default,
            },
      ),
      `${spec.slug} parameters differ`,
    );
  }
});
