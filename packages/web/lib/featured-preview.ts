import { effectExecution, type EffectExecution } from "./effect-runtime";

export type FeaturedDemoSource = EffectExecution | "static";

/**
 * The homepage already bundles its eight default demos. Keep using those for
 * official entries, and reserve the sandboxed frame for a published user
 * package, including an upload that replaces an official slug.
 */
export function featuredDemoSource(
  codeSource: "official" | "user" | undefined,
  packageId: string | null | undefined,
  hasStaticDemo: boolean,
): FeaturedDemoSource {
  const execution = effectExecution(codeSource, packageId);
  return execution === "official" && hasStaticDemo ? "static" : execution;
}
