import { writeFileSync } from "node:fs";
import { promptModules } from "../content/effects/prompt-modules";
import { inspectSource } from "./source-dependencies";

const manifest = Object.fromEntries(promptModules.map(({ spec }) => [
  spec.sourcePath, inspectSource(spec.sourcePath),
]));
writeFileSync("content/effects/source-dependencies.json", JSON.stringify(manifest, null, 2) + "\n");
