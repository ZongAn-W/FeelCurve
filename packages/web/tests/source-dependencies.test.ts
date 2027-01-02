import assert from "node:assert/strict";
import test from "node:test";
import { livePromptModules } from "../content/effects/prompt-modules";
import { sourceDependencies } from "../lib/source-dependencies";
import { inspectSource, runtimeImports } from "../scripts/source-dependencies";

test("every live source manifest matches the runtime dependency graph", () => {
  for (const { spec } of livePromptModules) {
    const result = sourceDependencies(spec);
    assert.deepEqual(result, inspectSource(spec.sourcePath), spec.slug);
    const paths = [spec.sourcePath, ...result.direct, ...result.indirect];
    assert.equal(new Set(paths).size, paths.length);
    assert.ok(result.packages.includes("react"));
    assert.equal(result.packages.length, new Set(result.packages).size);
    for (const file of paths) assert.match(file, /^(components|lib|content)\/[\w./-]+\.tsx?$/);
  }
});

test("distinguishes transitive files, aliases, external packages and local type imports", () => {
  function get(slug: string) {
    return sourceDependencies(livePromptModules.find(m => m.spec.slug === slug)!.spec);
  }
  const magnetic = get("magnetic-button");
  assert.deepEqual(magnetic.direct, [
    "content/effects/magnetic-button/constants.ts",
    "lib/use-reduced-motion.ts",
  ]);
  assert.deepEqual(magnetic.packages, ["motion", "react"]);
  assert.ok(magnetic.alias);
  const scroll = get("scroll-card-stack");
  assert.deepEqual(scroll.direct, ["components/effects/ScrollScene.tsx"]);
  assert.deepEqual(scroll.indirect, ["lib/use-reduced-motion.ts"]);
  assert.ok(scroll.alias && scroll.theme);
  const tilt = get("tilt-card");
  assert.deepEqual(tilt.direct, ["content/effects/tilt-card/constants.ts", "lib/use-reduced-motion.ts"]);
  assert.deepEqual(tilt.packages, ["motion", "react"]);
  const drag = get("drag-stepper");
  assert.deepEqual(drag.direct, ["components/effects/control-surfaces.ts"]);
  assert.deepEqual(drag.indirect, []);
  assert.deepEqual(drag.packages, ["react"]);
  assert.equal(drag.alias, false);
  assert.deepEqual(get("theme-reveal").packages, ["react", "react-dom"]);
  assert.deepEqual(get("submit-button").direct, [
    "content/effects/submit-button/constants.ts",
    "lib/use-reduced-motion.ts",
  ]);
  assert.equal(get("submit-button").localeType, true);
  assert.equal(get("toast-exit").stageLight, true);
  assert.deepEqual(runtimeImports(`
    import type { Foo } from "./foo";
    export type { Bar } from "./bar";
    import { type Label, display } from "./mixed";
    import "./side-effect";
    display();
  `, "sample.ts"), ["./mixed", "./side-effect"]);
});
