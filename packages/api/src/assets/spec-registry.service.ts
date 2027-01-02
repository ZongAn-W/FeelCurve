import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { catalogActive, liveSlugs } from "../copies/catalog";
import { PrismaService } from "../prisma/prisma.service";
import { BUILTIN_ASSET_SPECS } from "./builtin-specs.generated";
import { computeSpecRef } from "./spec-ref";
import type {
  AssetParamDefinition,
  AssetSpecDefinition,
} from "./types";

type StoredContent = {
  spec?: { params?: unknown };
  packageId?: unknown;
};

function parseStoredContent(raw: string | null): StoredContent | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as StoredContent) : null;
  } catch {
    return null;
  }
}

function paramDefinitions(raw: unknown): AssetParamDefinition[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const definitions: AssetParamDefinition[] = [];
  const keys = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== "object") return null;
    const value = item as Record<string, unknown>;
    if (typeof value.key !== "string" || !value.key || keys.has(value.key)) {
      return null;
    }
    if (value.kind === "number") {
      if (
        typeof value.min !== "number" ||
        typeof value.max !== "number" ||
        typeof value.step !== "number" ||
        typeof value.default !== "number" ||
        !Number.isFinite(value.min) ||
        !Number.isFinite(value.max) ||
        !Number.isFinite(value.step) ||
        !Number.isFinite(value.default) ||
        value.min >= value.max ||
        value.step <= 0
      ) {
        return null;
      }
      definitions.push({
        key: value.key,
        kind: "number",
        min: value.min,
        max: value.max,
        step: value.step,
        default: value.default,
      });
    } else if (value.kind === "boolean" && typeof value.default === "boolean") {
      definitions.push({
        key: value.key,
        kind: "boolean",
        default: value.default,
      });
    } else {
      return null;
    }
    keys.add(value.key);
  }
  return definitions;
}

@Injectable()
export class AssetSpecRegistry {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Resolve a live catalog effect. Before the catalog is initialized the
   * compiled live registry is authoritative; afterwards the published catalog
   * rows are authoritative so removed or replaced effects are rejected.
   */
  async resolve(
    slug: string,
    db: Pick<Prisma.TransactionClient, "catalogItem"> = this.prisma,
  ): Promise<AssetSpecDefinition | null> {
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
      return null;
    }
    if (!catalogActive) {
      return BUILTIN_ASSET_SPECS[slug] ?? null;
    }
    if (!liveSlugs.has(slug)) return null;
    const row = await db.catalogItem.findUnique({
      where: { slug },
      select: { status: true, published: true, builtin: true },
    });
    if (!row || row.status !== "live") return null;
    const content = parseStoredContent(row.published);
    const params = paramDefinitions(content?.spec?.params);
    if (params) {
      const packageId =
        typeof content?.packageId === "string" && content.packageId
          ? content.packageId
          : null;
      return {
        slug,
        specRef: computeSpecRef(params),
        runtimeRef: packageId ? `catalog:${packageId}` : `official:${slug}`,
        params,
      };
    }
    const builtin = BUILTIN_ASSET_SPECS[slug];
    return builtin && row.builtin
      ? { ...builtin, runtimeRef: `official:${slug}` }
      : null;
  }
}
