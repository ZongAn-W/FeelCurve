import { createHash } from "node:crypto";
import type { AssetParamDefinition } from "./types";

/**
 * Hash the parameter structure, not labels or defaults. Copy and default-only
 * changes keep the same reference; added, removed, retyped, or range/step
 * changes produce a different one.
 */
export function computeSpecRef(params: readonly AssetParamDefinition[]): string {
  const shape = params.map((param) =>
    param.kind === "number"
      ? [param.key, param.kind, param.min, param.max, param.step]
      : [param.key, param.kind],
  );
  return "spec_" + createHash("sha256").update(JSON.stringify(shape)).digest("hex").slice(0, 16);
}
