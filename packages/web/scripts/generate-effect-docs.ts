import { checkEffectDocs, writeEffectDocs } from "../lib/effect-docs";

if (process.argv.includes("--check")) {
  const stale = checkEffectDocs();
  if (stale.length) {
    console.error(`Generated effect docs are stale: ${stale.join(", ")}`);
    console.error("Run `npm run docs:effects --workspace @feelcurve/web` and commit the result.");
    process.exitCode = 1;
  } else {
    console.log("Generated effect docs are up to date.");
  }
} else {
  const changed = writeEffectDocs();
  console.log(changed.length ? `Updated ${changed.join(", ")}` : "Generated effect docs are already up to date.");
}
