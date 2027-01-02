export type EffectExecution = "official" | "sandbox" | "none";

/**
 * The published code source wins over historical package metadata. An official
 * entry may still carry the package id from the migration, but it must not
 * create an iframe unless the live revision actually uses an uploaded package.
 */
export function effectExecution(
  codeSource: "official" | "user" | undefined,
  packageId?: string | null,
): EffectExecution {
  if (codeSource === "user" && packageId) return "sandbox";
  if (codeSource === "official" || !codeSource) return "official";
  return "none";
}
