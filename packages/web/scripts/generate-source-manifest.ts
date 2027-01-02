import { writeFileSync } from "node:fs";
import { promptModules } from "../content/effects/prompt-modules";
import { installedOfficialContent } from "../content/effects/official-installed.generated";
import { inspectSource } from "./source-dependencies";

const specs = [
  ...promptModules.map(({ spec }) => spec),
  ...installedOfficialContent.map(({ spec }) => spec),
];
const manifest = Object.fromEntries(specs.map((spec) => [
  spec.sourcePath, inspectSource(spec.sourcePath),
]));
writeFileSync("content/effects/source-dependencies.json", JSON.stringify(manifest, null, 2) + "\n");
