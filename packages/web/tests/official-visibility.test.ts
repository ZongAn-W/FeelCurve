import assert from "node:assert/strict";
import test from "node:test";
import { installedOfficialContent } from "../content/effects/official-installed.generated";
import {
  LOCAL_ONLY_OFFICIAL_SLUGS,
  publicInstalledOfficialContent,
} from "../content/effects/official-visibility";

test("snapshot keeps local verification samples out of the public effect set", () => {
  assert.deepEqual(LOCAL_ONLY_OFFICIAL_SLUGS, ["native-switch", "react-switch"]);
  assert.deepEqual(
    installedOfficialContent.map(({ spec }) => spec.slug).sort(),
    ["native-switch", "prism-orbit", "react-switch"],
  );
  assert.deepEqual(
    publicInstalledOfficialContent.map(({ spec }) => spec.slug),
    ["prism-orbit"],
  );
});
