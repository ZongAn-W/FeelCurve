import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { PrismaService } from "../prisma/prisma.service";
import { CommunityAccessService } from "../community/community-access.service";
import { parseCommunity, copyPublicSchema } from "../community/community.validation";
import { AssetSpecRegistry } from "./spec-registry.service";
import {
  addEntrySchema,
  copyPresetSchema,
  createCollectionSchema,
  createPresetSchema,
  defaultParams,
  isAllowedKey,
  normalizeTags,
  noteSchema,
  parseBody,
  restorePresetSchema,
  settingSchema,
  updateCollectionSchema,
  updatePresetSchema,
  validateParams,
  type CollectionEntryInput,
  type CollectionTargetInput,
  type CreateCollectionInput,
  type CreatePresetInput,
  type Setting,
  type UpdateCollectionInput,
  type UpdatePresetInput,
} from "./assets.validation";
import type {
  AssetParams,
  AssetSpecDefinition,
  CollectionEntrySnapshot,
  EntrySnapshot,
  PresetSnapshot,
  PresetVersionSnapshot,
} from "./types";

type Tx = Prisma.TransactionClient;
type StoredSetting = {
  targetKind: string;
  catalogSlug: string;
  specRef: string;
  runtimeRef: string | null;
  params: string;
  stack: string;
  variant: string;
  promptLang: string;
};

const MAX_COLLECTION_ENTRIES = 100;
const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_PAGE = 50;
const DEFAULT_PAGE = 20;

function newId(prefix: string): string {
  return `${prefix}_${randomBytes(12).toString("hex")}`;
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(",")}}`;
}

function requestHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

function parseStringArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch {
    return [];
  }
}

function parseParams(value: string): AssetParams {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const result: AssetParams = {};
    for (const [key, item] of Object.entries(parsed)) {
      if (typeof item === "number" || typeof item === "boolean") {
        result[key] = item;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function storedSetting(row: StoredSetting): PresetSnapshot {
  return {
    target: {
      kind: "catalog",
      slug: row.catalogSlug,
      specRef: row.specRef,
      runtimeRef: row.runtimeRef,
    },
    params: parseParams(row.params),
    stack: row.stack as PresetSnapshot["stack"],
    variant: row.variant as PresetSnapshot["variant"],
    promptLang: row.promptLang as PresetSnapshot["promptLang"],
  };
}

function settingData(setting: Setting) {
  return {
    targetKind: "catalog",
    catalogSlug: setting.slug,
    specRef: setting.specRef,
    runtimeRef: setting.runtimeRef,
    params: JSON.stringify(setting.params),
    stack: setting.stack,
    variant: setting.variant,
    promptLang: setting.promptLang,
  };
}

function snapshotSetting(setting: Setting): PresetSnapshot {
  return {
    target: {
      kind: "catalog",
      slug: setting.slug,
      specRef: setting.specRef,
      runtimeRef: setting.runtimeRef,
    },
    params: setting.params,
    stack: setting.stack,
    variant: setting.variant,
    promptLang: setting.promptLang,
  };
}

function defaultEntrySnapshot(setting: Setting, title: string): EntrySnapshot {
  return { ...snapshotSetting(setting), title };
}

function copyTitle(title: string): string {
  const suffix = " (copy)";
  return `${title.slice(0, 60 - suffix.length)}${suffix}`;
}

function encodeCursor(updatedAt: Date, id: string): string {
  return Buffer.from(
    JSON.stringify({ u: updatedAt.toISOString(), i: id }),
    "utf8",
  ).toString("base64url");
}

function decodeCursor(raw: string): { updatedAt: Date; id: string } {
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8"),
    ) as { u?: unknown; i?: unknown };
    if (typeof parsed.u !== "string" || typeof parsed.i !== "string") {
      throw new Error("bad cursor");
    }
    const updatedAt = new Date(parsed.u);
    if (Number.isNaN(updatedAt.getTime()) || parsed.i.length === 0) {
      throw new Error("bad cursor");
    }
    return { updatedAt, id: parsed.i };
  } catch {
    throw new BadRequestException({
      statusCode: 400,
      message: "INVALID_CURSOR",
    });
  }
}

function isRetryableTransactionError(error: unknown): boolean {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    (error.code === "P2034" || error.code === "P2028")
  ) {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /database is locked|SQLITE_BUSY|SQLITE_LOCKED/i.test(message);
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function revisionConflict(resource: "preset" | "collection", currentRevision: number): never {
  throw new ConflictException({
    statusCode: 409,
    message: "REVISION_CONFLICT",
    resource,
    currentRevision,
  });
}

function workUnavailable(): never {
  throw new NotFoundException({
    statusCode: 404,
    message: "WORK_UNAVAILABLE",
  });
}

@Injectable()
export class AssetsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly specs: AssetSpecRegistry,
    private readonly access: CommunityAccessService,
  ) {}

  /**
   * Check the stored result before parsing or touching catalog state. This is
   * what lets a retry replay the first success even if the target was later
   * removed, and a same-key/different-body request fail with 409.
   */
  async runIdempotent<T>(
    userId: string,
    action: string,
    key: string | undefined,
    rawBody: unknown,
    work: (tx: Tx) => Promise<T>,
  ): Promise<T> {
    if (!key || !isAllowedKey(key)) {
      throw new BadRequestException({
        statusCode: 400,
        message: "IDEMPOTENCY_KEY_REQUIRED",
      });
    }
    const hash = requestHash(rawBody ?? null);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            const now = new Date();
            await tx.assetIdempotency.deleteMany({
              where: { userId, action, key, expiresAt: { lte: now } },
            });
            const existing = await tx.assetIdempotency.findUnique({
              where: { userId_action_key: { userId, action, key } },
            });
            if (existing) {
              if (existing.requestHash !== hash) {
                throw new ConflictException({
                  statusCode: 409,
                  message: "IDEMPOTENCY_CONFLICT",
                });
              }
              return JSON.parse(existing.responseJson) as T;
            }
            const result = await work(tx);
            await tx.assetIdempotency.create({
              data: {
                id: newId("idem"),
                userId,
                action,
                key,
                requestHash: hash,
                statusCode: 201,
                responseJson: JSON.stringify(result),
                resourceId:
                  typeof result === "object" && result && "id" in result
                    ? String((result as { id: unknown }).id)
                    : null,
                expiresAt: new Date(Date.now() + IDEMPOTENCY_TTL_MS),
              },
            });
            return result;
          },
          { timeout: 15_000, maxWait: 5_000 },
        );
      } catch (error) {
        if (isUniqueConstraintError(error)) {
          const existing = await this.prisma.assetIdempotency.findUnique({
            where: { userId_action_key: { userId, action, key } },
          });
          if (existing) {
            if (existing.requestHash !== hash) {
              throw new ConflictException({
                statusCode: 409,
                message: "IDEMPOTENCY_CONFLICT",
              });
            }
            return JSON.parse(existing.responseJson) as T;
          }
        }
        if (isRetryableTransactionError(error) && attempt < 4) {
          await new Promise((resolve) => setTimeout(resolve, 20 * (attempt + 1)));
          continue;
        }
        throw error;
      }
    }
    throw new ConflictException({
      statusCode: 409,
      message: "IDEMPOTENCY_RETRY_EXHAUSTED",
    });
  }

  private async requireLiveSpec(
    tx: Tx,
    slug: string,
  ): Promise<AssetSpecDefinition> {
    const spec = await this.specs.resolve(slug, tx);
    if (!spec) {
      throw new NotFoundException({
        statusCode: 404,
        message: "EFFECT_UNAVAILABLE",
      });
    }
    return spec;
  }

  private async validateSetting(
    tx: Tx,
    input: z.infer<typeof settingSchema>,
  ): Promise<Setting> {
    const spec = await this.requireLiveSpec(tx, input.target.slug);
    if (input.target.specRef !== spec.specRef) {
      throw new ConflictException({
        statusCode: 409,
        message: "SPEC_CHANGED",
        resource: "effect",
        currentSpecRef: spec.specRef,
        currentRuntimeRef: spec.runtimeRef,
      });
    }
    const issues = validateParams(spec, input.params);
    if (issues.length > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: "INVALID_SETTINGS",
        issues,
      });
    }
    return {
      slug: spec.slug,
      specRef: spec.specRef,
      runtimeRef: spec.runtimeRef,
      params: input.params as AssetParams,
      stack: input.stack,
      variant: input.variant,
      promptLang: input.promptLang,
    };
  }

  private async loadOwnedWork(
    tx: Pick<Prisma.TransactionClient, "work">,
    userId: string,
    id: string,
  ) {
    const work = await tx.work.findFirst({
      where: { id, ownerId: userId, deletedAt: null },
      include: {
        versions: {
          orderBy: { number: "desc" },
          include: { preset: true },
        },
      },
    });
    if (!work) workUnavailable();
    const current =
      work.versions.find((version) => version.id === work.draftVersionId) ??
      work.versions[0];
    if (!current) workUnavailable();
    return { work, current };
  }

  private async createPresetVersionTx(
    tx: Tx,
    userId: string,
    workId: string,
    number: number,
    input: {
      title: string;
      description: string;
      tags: string[];
      changeNote?: string | null;
      lineage?: {
        sourceVersionId: string | null;
        sourceLicenseRef: string | null;
        rootRef: string | null;
        licenseRef?: string | null;
      };
    },
    setting: Setting,
  ) {
    const versionId = newId("ver");
    await tx.workVersion.create({
      data: {
        id: versionId,
        workId,
        number,
        title: input.title,
        description: input.description,
        tags: JSON.stringify(normalizeTags(input.tags)),
        changeNote: input.changeNote ?? null,
        ...(input.lineage
          ? {
              sourceVersionId: input.lineage.sourceVersionId,
              sourceLicenseRef: input.lineage.sourceLicenseRef,
              rootRef: input.lineage.rootRef,
              ...(input.lineage.licenseRef !== undefined
                ? { licenseRef: input.lineage.licenseRef }
                : {}),
            }
          : {}),
        preset: { create: settingData(setting) },
      },
    });
    return versionId;
  }

  private async snapshotEntry(
    tx: Tx,
    userId: string,
    input: CollectionEntryInput["target"],
  ): Promise<{
    targetKind: "effect" | "preset";
    catalogSlug: string;
    targetWorkId: string | null;
    targetPresetVersionId: string | null;
    targetVersionRef: string;
    targetKey: string;
    targetTitle: string;
    settings: EntrySnapshot;
  }> {
    if (input.kind === "placeholder") {
      throw new BadRequestException({
        statusCode: 400,
        message: "INVALID_ENTRY",
      });
    }
    if (input.kind === "effect") {
      const spec = await this.requireLiveSpec(tx, input.slug);
      const setting: Setting = {
        slug: spec.slug,
        specRef: spec.specRef,
        runtimeRef: spec.runtimeRef,
        params: defaultParams(spec),
        stack: "react",
        variant: "full",
        promptLang: "zh",
      };
      return {
        targetKind: "effect",
        catalogSlug: input.slug,
        targetWorkId: null,
        targetPresetVersionId: null,
        targetVersionRef: "default",
        targetKey: `effect:${input.slug}:default`,
        targetTitle: input.slug,
        settings: defaultEntrySnapshot(setting, input.slug),
      };
    }

    const preset = await tx.work.findFirst({
      where: {
        id: input.presetId,
        ownerId: userId,
        kind: "preset",
        deletedAt: null,
      },
      include: {
        versions: {
          orderBy: { number: "desc" },
          include: { preset: true },
        },
      },
    });
    if (!preset) workUnavailable();
    const version =
      preset.versions.find((item) => item.id === input.versionId) ??
      preset.versions.find((item) => item.id === preset.draftVersionId) ??
      preset.versions[0];
    if (!version || !version.preset || (input.versionId && version.id !== input.versionId)) {
      workUnavailable();
    }
    const setting = storedSetting(version.preset);
    const snapshot: EntrySnapshot = {
      ...setting,
      title: version.title,
      targetTitle: version.title,
      presetId: preset.id,
      presetVersionId: version.id,
      presetVersionNumber: version.number,
    };
    return {
      targetKind: "preset",
      catalogSlug: setting.target.slug,
      targetWorkId: preset.id,
      targetPresetVersionId: version.id,
      targetVersionRef: version.id,
      targetKey: `preset:${preset.id}:${version.id}`,
      targetTitle: version.title,
      settings: snapshot,
    };
  }

  private async resolveEntriesTx(
    tx: Tx,
    userId: string,
    entries: readonly CollectionEntryInput[],
    existing?: Map<
      string,
      {
        entryKey: string;
        targetKind: string;
        catalogSlug: string | null;
        targetWorkId: string | null;
        targetPresetVersionId: string | null;
        targetVersionRef: string | null;
        targetKey: string;
        targetTitle: string | null;
        settingsSnapshot: string;
      }
    >,
  ) {
    if (entries.length > MAX_COLLECTION_ENTRIES) {
      throw new ConflictException({
        statusCode: 409,
        message: "COLLECTION_LIMIT",
        limit: MAX_COLLECTION_ENTRIES,
      });
    }
    const seenKeys = new Set<string>();
    const seenTargets = new Set<string>();
    const resolved = [];
    for (const entry of entries) {
      let snapshot;
      if (entry.target.kind === "placeholder") {
        const old = entry.entryKey ? existing?.get(entry.entryKey) : undefined;
        if (!old) {
          throw new BadRequestException({
            statusCode: 400,
            message: "INVALID_ENTRY",
          });
        }
        if (old.targetKind === "preset" && old.targetWorkId) {
          throw new BadRequestException({
            statusCode: 400,
            message: "INVALID_ENTRY",
          });
        }
        if (old.targetKind === "effect") {
          const stillLive = await this.specs.resolve(old.catalogSlug ?? "", tx);
          if (stillLive) {
            throw new BadRequestException({
              statusCode: 400,
              message: "INVALID_ENTRY",
            });
          }
        }
        snapshot = {
          targetKind: old.targetKind as "effect" | "preset",
          catalogSlug: old.catalogSlug ?? "",
          targetWorkId: old.targetWorkId,
          targetPresetVersionId: null,
          targetVersionRef: old.targetVersionRef ?? "unavailable",
          targetKey: old.targetKey,
          targetTitle: old.targetTitle ?? "",
          settings: JSON.parse(old.settingsSnapshot) as EntrySnapshot,
        };
      } else {
        const targetInput = entry.target;
        const old = existing?.get(entry.entryKey ?? "");
        const keepsForeignReference = Boolean(
          targetInput.kind === "preset" &&
            entry.entryKey &&
            old &&
            old.targetKind === "preset" &&
            old.targetWorkId === targetInput.presetId &&
            old.targetPresetVersionId &&
            (!targetInput.versionId ||
              targetInput.versionId === old.targetPresetVersionId),
        );
        if (keepsForeignReference && old?.targetWorkId) {
          const owner = await tx.work.findUnique({
            where: { id: old.targetWorkId },
            select: { ownerId: true },
          });
          if (owner && owner.ownerId !== userId) {
            // A collection copied from a public source can keep referencing
            // someone else's preset. Only the still-public, fixed version is
            // allowed; private or removed targets stay as explicit blockers.
            const record = await this.access.resolveInternalPublicWork(
              old.targetWorkId,
              tx,
            );
            if (
              !record ||
              record.kind !== "preset" ||
              record.versionId !== old.targetPresetVersionId
            ) {
              throw new BadRequestException({
                statusCode: 400,
                message: "INVALID_ENTRY",
                entryKey: entry.entryKey,
              });
            }
            snapshot = {
              targetKind: "preset" as const,
              catalogSlug: old.catalogSlug ?? record.setting.target.slug,
              targetWorkId: old.targetWorkId,
              targetPresetVersionId: old.targetPresetVersionId,
              targetVersionRef:
                old.targetVersionRef ?? old.targetPresetVersionId,
              targetKey: old.targetKey,
              targetTitle: record.title,
              settings: {
                ...record.setting,
                title: record.title,
                targetTitle: record.title,
                presetId: old.targetWorkId,
                presetVersionId: old.targetPresetVersionId,
                presetVersionNumber: record.versionNumber,
              } as EntrySnapshot,
            };
          }
        }
        if (!snapshot) {
          snapshot = await this.snapshotEntry(tx, userId, entry.target);
        }
      }
      if (seenTargets.has(snapshot.targetKey)) {
        throw new ConflictException({
          statusCode: 409,
          message: "DUPLICATE_ENTRY",
          targetKey: snapshot.targetKey,
        });
      }
      seenTargets.add(snapshot.targetKey);
      const entryKey = entry.entryKey ?? newId("ent");
      if (seenKeys.has(entryKey)) {
        throw new BadRequestException({
          statusCode: 400,
          message: "DUPLICATE_ENTRY_KEY",
          entryKey,
        });
      }
      seenKeys.add(entryKey);
      resolved.push({ entryKey, scene: entry.scene ?? "", snapshot });
    }
    return resolved;
  }

  private async appendCollectionVersionTx(
    tx: Tx,
    userId: string,
    work: {
      id: string;
      revision: number;
      draftVersionId: string | null;
    },
    current: {
      id: string;
      number: number;
      title: string;
      description: string;
      tags: string;
      sourceVersionId: string | null;
      sourceLicenseRef: string | null;
      rootRef: string | null;
    },
    entries: ReadonlyArray<{
      entryKey: string;
      position: number;
      targetKind: "effect" | "preset";
      catalogSlug: string;
      targetWorkId: string | null;
      targetPresetVersionId: string | null;
      targetVersionRef: string;
      targetKey: string;
      targetTitle: string;
      scene: string;
      settings: EntrySnapshot;
    }>,
    metadata?: { title: string; description: string; tags: string[]; changeNote?: string | null },
  ) {
    if (entries.length > MAX_COLLECTION_ENTRIES) {
      throw new ConflictException({
        statusCode: 409,
        message: "COLLECTION_LIMIT",
        limit: MAX_COLLECTION_ENTRIES,
      });
    }
    const nextNumber = current.number + 1;
    const versionId = newId("ver");
    const updated = await tx.work.updateMany({
      where: { id: work.id, ownerId: userId, revision: work.revision },
      data: {
        revision: { increment: 1 },
        draftVersionId: versionId,
      },
    });
    if (updated.count !== 1) revisionConflict("collection", work.revision);
    const normalizedTags = metadata ? normalizeTags(metadata.tags) : parseStringArray(current.tags);
    await tx.workVersion.create({
      data: {
        id: versionId,
        workId: work.id,
        number: nextNumber,
        title: metadata?.title ?? current.title,
        description: metadata?.description ?? current.description,
        tags: JSON.stringify(normalizedTags),
        changeNote: metadata?.changeNote ?? null,
        sourceVersionId: current.sourceVersionId,
        sourceLicenseRef: current.sourceLicenseRef,
        rootRef: current.rootRef,
      },
    });
    for (const entry of entries) {
      await tx.collectionEntry.create({
        data: {
          id: newId("ent"),
          collectionVersionId: versionId,
          entryKey: entry.entryKey,
          position: entry.position,
          targetKind: entry.targetKind,
          catalogSlug: entry.catalogSlug,
          targetWorkId: entry.targetWorkId,
          targetPresetVersionId: entry.targetPresetVersionId,
          targetVersionRef: entry.targetVersionRef,
          targetKey: entry.targetKey,
          targetTitle: entry.targetTitle,
          scene: entry.scene,
          settingsSnapshot: JSON.stringify(entry.settings),
        },
      });
    }
    return {
      versionId,
      versionNumber: nextNumber,
      revision: work.revision + 1,
    };
  }

  private async copyEntriesToTx(
    tx: Tx,
    collectionVersionId: string,
    entries: ReadonlyArray<{
      entryKey: string;
      position: number;
      targetKind: string;
      catalogSlug: string | null;
      targetWorkId: string | null;
      targetPresetVersionId: string | null;
      targetVersionRef: string | null;
      targetKey: string;
      targetTitle: string | null;
      scene: string;
      settingsSnapshot: string;
      targetPresetVersion?: { number: number } | null;
    }>,
  ) {
    for (const entry of entries) {
      const settings = JSON.parse(entry.settingsSnapshot) as EntrySnapshot;
      await tx.collectionEntry.create({
        data: {
          id: newId("ent"),
          collectionVersionId,
          entryKey: entry.entryKey,
          position: entry.position,
          targetKind: entry.targetKind,
          catalogSlug: entry.catalogSlug,
          targetWorkId: entry.targetWorkId,
          targetPresetVersionId: entry.targetPresetVersionId,
          targetVersionRef: entry.targetVersionRef ?? "default",
          targetKey: entry.targetKey,
          targetTitle: entry.targetTitle ?? settings.title,
          scene: entry.scene,
          settingsSnapshot: entry.settingsSnapshot,
        },
      });
    }
  }

  async createPreset(userId: string, rawBody: unknown, key?: string) {
    return this.runIdempotent(
      userId,
      "preset.create",
      key,
      rawBody,
      async (tx) => {
        const input: CreatePresetInput = parseBody(createPresetSchema, rawBody);
        const setting = await this.validateSetting(tx, input);
        const tags = normalizeTags(input.tags ?? []);
        let addTo:
          | {
              collectionId: string;
              current: {
                id: string;
                number: number;
                title: string;
                description: string;
                tags: string;
              };
              work: { id: string; revision: number; draftVersionId: string | null };
              existing: Array<{
                entryKey: string;
                position: number;
                targetKind: string;
                catalogSlug: string | null;
                targetWorkId: string | null;
                targetPresetVersionId: string | null;
                targetVersionRef: string | null;
                targetKey: string;
                targetTitle: string | null;
                scene: string;
                settingsSnapshot: string;
              }>;
            }
          | null = null;

        if (input.addTo) {
          const collection = await tx.work.findFirst({
            where: {
              id: input.addTo.collectionId,
              ownerId: userId,
              kind: "collection",
              deletedAt: null,
            },
            include: {
              versions: {
                orderBy: { number: "desc" },
                include: { entries: { orderBy: { position: "asc" } } },
              },
            },
          });
          if (!collection) workUnavailable();
          if (collection.revision !== input.addTo.expectedRevision) {
            revisionConflict("collection", collection.revision);
          }
          const current =
            collection.versions.find((version) => version.id === collection.draftVersionId) ??
            collection.versions[0];
          if (!current) workUnavailable();
          if (current.entries.length >= MAX_COLLECTION_ENTRIES) {
            throw new ConflictException({
              statusCode: 409,
              message: "COLLECTION_LIMIT",
              limit: MAX_COLLECTION_ENTRIES,
            });
          }
          addTo = {
            collectionId: collection.id,
            current: {
              id: current.id,
              number: current.number,
              title: current.title,
              description: current.description,
              tags: current.tags,
            },
            work: {
              id: collection.id,
              revision: collection.revision,
              draftVersionId: collection.draftVersionId,
            },
            existing: current.entries,
          };
        }

        const workId = newId("pre");
        await tx.work.create({
          data: {
            id: workId,
            ownerId: userId,
            kind: "preset",
            visibility: "private",
            revision: 1,
          },
        });
        const versionId = await this.createPresetVersionTx(
          tx,
          userId,
          workId,
          1,
          {
            title: input.title,
            description: input.description ?? "",
            tags,
            changeNote: input.changeNote ?? null,
          },
          setting,
        );
        await tx.work.update({
          where: { id: workId },
          data: { draftVersionId: versionId },
        });

        let collection:
          | { id: string; revision: number; entryKey: string }
          | undefined;
        if (addTo) {
          const entryKey = newId("ent");
          const entrySnapshot: EntrySnapshot = {
            ...snapshotSetting(setting),
            title: input.title,
            targetTitle: input.title,
            presetId: workId,
            presetVersionId: versionId,
            presetVersionNumber: 1,
          };
          const newVersionId = newId("ver");
          const updated = await tx.work.updateMany({
            where: {
              id: addTo.work.id,
              ownerId: userId,
              revision: addTo.work.revision,
            },
            data: {
              revision: { increment: 1 },
              draftVersionId: newVersionId,
            },
          });
          if (updated.count !== 1) {
            revisionConflict("collection", addTo.work.revision);
          }
          await tx.workVersion.create({
            data: {
              id: newVersionId,
              workId: addTo.work.id,
              number: addTo.current.number + 1,
              title: addTo.current.title,
              description: addTo.current.description,
              tags: addTo.current.tags,
              changeNote: null,
            },
          });
          await this.copyEntriesToTx(tx, newVersionId, addTo.existing);
          await tx.collectionEntry.create({
            data: {
              id: newId("ent"),
              collectionVersionId: newVersionId,
              entryKey,
              position: addTo.existing.length,
              targetKind: "preset",
              catalogSlug: setting.slug,
              targetWorkId: workId,
              targetPresetVersionId: versionId,
              targetVersionRef: versionId,
              targetKey: `preset:${workId}:${versionId}`,
              targetTitle: input.title,
              scene: "",
              settingsSnapshot: JSON.stringify(entrySnapshot),
            },
          });
          collection = {
            id: addTo.work.id,
            revision: addTo.work.revision + 1,
            entryKey,
          };
        }

        return {
          id: workId,
          kind: "preset" as const,
          visibility: "private" as const,
          revision: 1,
          versionId,
          versionNumber: 1,
          ...(collection ? { collection } : {}),
        };
      },
    );
  }

  async updatePreset(
    userId: string,
    presetId: string,
    rawBody: unknown,
    key?: string,
  ) {
    return this.runIdempotent(
      userId,
      "preset.version",
      key,
      { presetId, ...((rawBody as object) ?? {}) },
      async (tx) => {
        const input: UpdatePresetInput = parseBody(updatePresetSchema, rawBody);
        const setting = await this.validateSetting(tx, input);
        const { work, current } = await this.loadOwnedWork(tx, userId, presetId);
        if (work.kind !== "preset") workUnavailable();
        if (work.revision !== input.expectedRevision) {
          revisionConflict("preset", work.revision);
        }
        const versionNumber = current.number + 1;
        const versionId = await this.createPresetVersionTx(
          tx,
          userId,
          work.id,
          versionNumber,
          {
            title: input.title,
            description: input.description ?? "",
            tags: normalizeTags(input.tags ?? []),
            changeNote: input.changeNote ?? null,
            lineage: {
              sourceVersionId: current.sourceVersionId,
              sourceLicenseRef: current.sourceLicenseRef,
              rootRef: current.rootRef,
            },
          },
          setting,
        );
        const updated = await tx.work.updateMany({
          where: { id: work.id, ownerId: userId, revision: work.revision },
          data: {
            revision: { increment: 1 },
            draftVersionId: versionId,
          },
        });
        if (updated.count !== 1) revisionConflict("preset", work.revision);
        return {
          id: work.id,
          kind: "preset" as const,
          visibility: work.visibility,
          revision: work.revision + 1,
          versionId,
          versionNumber,
        };
      },
    );
  }

  async restorePresetVersion(
    userId: string,
    presetId: string,
    versionId: string,
    rawBody: unknown,
    key?: string,
  ) {
    return this.runIdempotent(
      userId,
      "preset.restore",
      key,
      { presetId, versionId, ...((rawBody as object) ?? {}) },
      async (tx) => {
        const input = parseBody(restorePresetSchema, rawBody);
        const { work, current } = await this.loadOwnedWork(tx, userId, presetId);
        if (work.kind !== "preset") workUnavailable();
        if (work.revision !== input.expectedRevision) {
          revisionConflict("preset", work.revision);
        }
        const source = work.versions.find((version) => version.id === versionId);
        if (!source || !source.preset) workUnavailable();
        const sourceSetting = storedSetting(source.preset);
        const spec = await this.requireLiveSpec(tx, sourceSetting.target.slug);
        if (sourceSetting.target.specRef !== spec.specRef) {
          const issues = validateParams(spec, sourceSetting.params);
          throw new ConflictException({
            statusCode: 409,
            message: "SPEC_CHANGED",
            resource: "effect",
            currentSpecRef: spec.specRef,
            currentRuntimeRef: spec.runtimeRef,
            issues,
          });
        }
        const issues = validateParams(spec, sourceSetting.params);
        if (issues.length > 0) {
          throw new BadRequestException({
            statusCode: 400,
            message: "INVALID_SETTINGS",
            issues,
          });
        }
        const setting: Setting = {
          slug: spec.slug,
          specRef: spec.specRef,
          runtimeRef: spec.runtimeRef,
          params: sourceSetting.params,
          stack: sourceSetting.stack,
          variant: sourceSetting.variant,
          promptLang: sourceSetting.promptLang,
        };
        const versionNumber = current.number + 1;
        const nextVersionId = await this.createPresetVersionTx(
          tx,
          userId,
          work.id,
          versionNumber,
          {
            title: source.title,
            description: source.description,
            tags: parseStringArray(source.tags),
            changeNote: null,
            lineage: {
              sourceVersionId: source.sourceVersionId,
              sourceLicenseRef: source.sourceLicenseRef,
              rootRef: source.rootRef,
            },
          },
          setting,
        );
        const updated = await tx.work.updateMany({
          where: { id: work.id, ownerId: userId, revision: work.revision },
          data: {
            revision: { increment: 1 },
            draftVersionId: nextVersionId,
          },
        });
        if (updated.count !== 1) revisionConflict("preset", work.revision);
        return {
          id: work.id,
          kind: "preset" as const,
          visibility: work.visibility,
          revision: work.revision + 1,
          versionId: nextVersionId,
          versionNumber,
          restoredFromVersionId: source.id,
          restoredFromVersionNumber: source.number,
        };
      },
    );
  }

  async copyPreset(
    userId: string,
    presetId: string,
    rawBody: unknown,
    key?: string,
  ) {
    return this.runIdempotent(
      userId,
      "preset.copy",
      key,
      { presetId, ...((rawBody as object) ?? {}) },
      async (tx) => {
        const input = parseBody(copyPresetSchema, rawBody);
        const { work, current } = await this.loadOwnedWork(tx, userId, presetId);
        if (work.kind !== "preset" || !current.preset) workUnavailable();
        if (
          input.expectedRevision !== undefined &&
          work.revision !== input.expectedRevision
        ) {
          revisionConflict("preset", work.revision);
        }
        const stored = storedSetting(current.preset);
        const setting: Setting = {
          slug: stored.target.slug,
          specRef: stored.target.specRef,
          runtimeRef: stored.target.runtimeRef ?? "",
          params: stored.params,
          stack: stored.stack,
          variant: stored.variant,
          promptLang: stored.promptLang,
        };
        const newWorkId = newId("pre");
        const newVersionId = newId("ver");
        await tx.work.create({
          data: {
            id: newWorkId,
            ownerId: userId,
            kind: "preset",
            visibility: "private",
            revision: 1,
            draftVersionId: newVersionId,
          },
        });
        await tx.workVersion.create({
          data: {
            id: newVersionId,
            workId: newWorkId,
            number: 1,
            title: input.title ?? copyTitle(current.title),
            description: current.description,
            tags: current.tags,
            changeNote: null,
            preset: { create: settingData(setting) },
          },
        });
        return {
          id: newWorkId,
          kind: "preset" as const,
          visibility: "private" as const,
          revision: 1,
          versionId: newVersionId,
          versionNumber: 1,
          sourceId: work.id,
          sourceVersionId: current.id,
        };
      },
    );
  }

  /**
   * Copy someone else's published work into the caller's private space.
   * Presets require an explicit remix license; collections always keep only
   * their still-valid public entries and never carry the author's private notes.
   */
  async copyPublicWork(
    userId: string,
    sourceId: string,
    rawBody: unknown,
    key?: string,
  ) {
    return this.runIdempotent(
      userId,
      "work.copy_public",
      key,
      { sourceId, ...((rawBody as object) ?? {}) },
      async (tx) => {
        const input = parseCommunity(copyPublicSchema, rawBody ?? {});
        const source = await this.access.getCopyablePublicWork(sourceId, tx);
        if (!source) workUnavailable();
        if (input.title !== undefined) {
          if (!input.title.trim()) {
            throw new BadRequestException({
              statusCode: 400,
              message: "INVALID_INPUT",
            });
          }
        }
        if (source.kind === "preset") {
          if (!source.remixAllowed) {
            throw new ForbiddenException({
              statusCode: 403,
              message: "REMIX_NOT_ALLOWED",
            });
          }
          const newWorkId = newId("pre");
          const newVersionId = newId("ver");
          const setting = source.setting;
          await tx.work.create({
            data: {
              id: newWorkId,
              ownerId: userId,
              kind: "preset",
              visibility: "private",
              revision: 1,
              draftVersionId: newVersionId,
            },
          });
          await tx.workVersion.create({
            data: {
              id: newVersionId,
              workId: newWorkId,
              number: 1,
              title: input.title?.trim() || copyTitle(source.title),
              description: source.description,
              tags: JSON.stringify(source.tags),
              changeNote: null,
              sourceVersionId: source.versionId,
              sourceLicenseRef: source.licenseRef,
              rootRef: source.sourceRootRef ?? source.workId,
              preset: {
                create: settingData({
                  slug: setting.target.slug,
                  specRef: setting.target.specRef,
                  runtimeRef: setting.target.runtimeRef ?? "",
                  params: setting.params,
                  stack: setting.stack,
                  variant: setting.variant,
                  promptLang: setting.promptLang,
                }),
              },
            },
          });
          return {
            id: newWorkId,
            kind: "preset" as const,
            visibility: "private" as const,
            revision: 1,
            versionId: newVersionId,
            versionNumber: 1,
            sourceId: source.workId,
            sourceVersionId: source.versionId,
            sourceVersionNumber: source.versionNumber,
            remixAllowed: true,
          };
        }

        if (source.entries.length === 0) workUnavailable();
        const newWorkId = newId("col");
        const newVersionId = newId("ver");
        await tx.work.create({
          data: {
            id: newWorkId,
            ownerId: userId,
            kind: "collection",
            visibility: "private",
            revision: 1,
            draftVersionId: newVersionId,
          },
        });
        await tx.workVersion.create({
          data: {
            id: newVersionId,
            workId: newWorkId,
            number: 1,
            title: input.title?.trim() || copyTitle(source.title),
            description: source.description,
            tags: JSON.stringify(source.tags),
            changeNote: null,
            sourceVersionId: source.versionId,
            sourceLicenseRef: source.licenseRef,
            rootRef: source.sourceRootRef ?? source.workId,
          },
        });
        let position = 0;
        for (const entry of source.entries) {
          const isPreset = entry.targetKind === "preset";
          await tx.collectionEntry.create({
            data: {
              id: newId("ent"),
              collectionVersionId: newVersionId,
              entryKey: newId("ent"),
              position,
              targetKind: entry.targetKind,
              catalogSlug: entry.catalogSlug,
              targetWorkId: isPreset ? entry.targetWorkId : null,
              targetPresetVersionId: isPreset
                ? entry.targetPresetVersionId
                : null,
              targetVersionRef: isPreset
                ? entry.targetPresetVersionId ?? entry.targetVersionRef
                : "default",
              targetKey: entry.targetKey,
              targetTitle: entry.targetTitle || entry.title,
              scene: entry.scene,
              settingsSnapshot: entry.settingsSnapshot,
            },
          });
          position += 1;
        }
        return {
          id: newWorkId,
          kind: "collection" as const,
          visibility: "private" as const,
          revision: 1,
          versionId: newVersionId,
          versionNumber: 1,
          sourceId: source.workId,
          sourceVersionId: source.versionId,
          sourceVersionNumber: source.versionNumber,
          entryCount: position,
          remixAllowed: false,
        };
      },
    );
  }

  async createCollection(userId: string, rawBody: unknown, key?: string) {
    return this.runIdempotent(
      userId,
      "collection.create",
      key,
      rawBody,
      async (tx) => {
        const input: CreateCollectionInput = parseBody(createCollectionSchema, rawBody);
        const entries = await this.resolveEntriesTx(tx, userId, input.entries);
        const workId = newId("col");
        const versionId = newId("ver");
        await tx.work.create({
          data: {
            id: workId,
            ownerId: userId,
            kind: "collection",
            visibility: "private",
            revision: 1,
            draftVersionId: versionId,
          },
        });
        await tx.workVersion.create({
          data: {
            id: versionId,
            workId,
            number: 1,
            title: input.title,
            description: input.description ?? "",
            tags: JSON.stringify(normalizeTags(input.tags ?? [])),
            changeNote: input.changeNote ?? null,
          },
        });
        for (const [position, item] of entries.entries()) {
          const snapshot = item.snapshot;
          await tx.collectionEntry.create({
            data: {
              id: newId("ent"),
              collectionVersionId: versionId,
              entryKey: item.entryKey,
              position,
              targetKind: snapshot.targetKind,
              catalogSlug: snapshot.catalogSlug,
              targetWorkId: snapshot.targetWorkId,
              targetPresetVersionId: snapshot.targetPresetVersionId,
              targetVersionRef: snapshot.targetVersionRef,
              targetKey: snapshot.targetKey,
              targetTitle: snapshot.targetTitle,
              scene: item.scene,
              settingsSnapshot: JSON.stringify(snapshot.settings),
            },
          });
        }
        return {
          id: workId,
          kind: "collection" as const,
          visibility: "private" as const,
          revision: 1,
          versionId,
          versionNumber: 1,
        };
      },
    );
  }

  async updateCollection(
    userId: string,
    collectionId: string,
    rawBody: unknown,
    key?: string,
  ) {
    return this.runIdempotent(
      userId,
      "collection.version",
      key,
      { collectionId, ...((rawBody as object) ?? {}) },
      async (tx) => {
        const input: UpdateCollectionInput = parseBody(updateCollectionSchema, rawBody);
        const { work, current } = await this.loadOwnedWork(tx, userId, collectionId);
        if (work.kind !== "collection") workUnavailable();
        if (work.revision !== input.expectedRevision) {
          revisionConflict("collection", work.revision);
        }
        const currentEntries = await tx.collectionEntry.findMany({
          where: { collectionVersionId: current.id },
        });
        const existingByKey = new Map(
          currentEntries.map((entry) => [entry.entryKey, entry]),
        );
        if (input.entries.length > MAX_COLLECTION_ENTRIES) {
          throw new ConflictException({
            statusCode: 409,
            message: "COLLECTION_LIMIT",
            limit: MAX_COLLECTION_ENTRIES,
          });
        }
        const resolved = await this.resolveEntriesTx(
          tx,
          userId,
          input.entries,
          existingByKey,
        );
        const result = await this.appendCollectionVersionTx(
          tx,
          userId,
          work,
          current,
          resolved.map((item, position) => ({
            entryKey: item.entryKey,
            position,
            ...item.snapshot,
            scene: item.scene,
            targetVersionRef: item.snapshot.targetVersionRef,
          })),
          {
            title: input.title,
            description: input.description ?? "",
            tags: normalizeTags(input.tags ?? []),
            changeNote: input.changeNote ?? null,
          },
        );
        return {
          id: work.id,
          kind: "collection" as const,
          visibility: work.visibility,
          ...result,
        };
      },
    );
  }

  async addCollectionEntry(
    userId: string,
    collectionId: string,
    rawBody: unknown,
    key?: string,
  ) {
    return this.runIdempotent(
      userId,
      "collection.entry",
      key,
      { collectionId, ...((rawBody as object) ?? {}) },
      async (tx) => {
        const input = parseBody(addEntrySchema, rawBody);
        const { work, current } = await this.loadOwnedWork(tx, userId, collectionId);
        if (work.kind !== "collection") workUnavailable();
        if (work.revision !== input.expectedRevision) {
          revisionConflict("collection", work.revision);
        }
        const currentEntries = await tx.collectionEntry.findMany({
          where: { collectionVersionId: current.id },
          orderBy: { position: "asc" },
          include: { targetPresetVersion: { select: { number: true } } },
        });
        if (currentEntries.length >= MAX_COLLECTION_ENTRIES) {
          throw new ConflictException({
            statusCode: 409,
            message: "COLLECTION_LIMIT",
            limit: MAX_COLLECTION_ENTRIES,
          });
        }
        const snapshot = await this.snapshotEntry(tx, userId, input.target as CollectionTargetInput);
        const duplicate = currentEntries.find((entry) => entry.targetKey === snapshot.targetKey);
        if (duplicate) {
          throw new ConflictException({
            statusCode: 409,
            message: "DUPLICATE_ENTRY",
            entryKey: duplicate.entryKey,
            targetKey: snapshot.targetKey,
          });
        }
        const entryKey = newId("ent");
        const result = await this.appendCollectionVersionTx(
          tx,
          userId,
          work,
          current,
          [
            ...currentEntries.map((entry) => ({
              entryKey: entry.entryKey,
              position: entry.position,
              targetKind: entry.targetKind as "effect" | "preset",
              catalogSlug: entry.catalogSlug ?? snapshot.catalogSlug,
              targetWorkId: entry.targetWorkId,
              targetPresetVersionId: entry.targetPresetVersionId,
              targetVersionRef: entry.targetVersionRef ?? "default",
              targetKey: entry.targetKey,
              targetTitle: entry.targetTitle ?? snapshot.targetTitle,
              scene: entry.scene,
              settings: JSON.parse(entry.settingsSnapshot) as EntrySnapshot,
            })),
            {
              entryKey,
              position: currentEntries.length,
              targetKind: snapshot.targetKind,
              catalogSlug: snapshot.catalogSlug,
              targetWorkId: snapshot.targetWorkId,
              targetPresetVersionId: snapshot.targetPresetVersionId,
              targetVersionRef: snapshot.targetVersionRef,
              targetKey: snapshot.targetKey,
              targetTitle: snapshot.targetTitle,
              scene: input.scene ?? "",
              settings: snapshot.settings,
            },
          ],
        );
        return {
          id: work.id,
          kind: "collection" as const,
          visibility: work.visibility,
          ...result,
          entry: { entryKey, targetKey: snapshot.targetKey },
        };
      },
    );
  }

  async listWorks(
    userId: string,
    kindRaw?: string,
    cursorRaw?: string,
    limitRaw?: string,
  ) {
    const kind = kindRaw === undefined || kindRaw === "" ? null : kindRaw;
    if (kind !== null && kind !== "preset" && kind !== "collection") {
      throw new BadRequestException({
        statusCode: 400,
        message: "INVALID_KIND",
      });
    }
    let limit = DEFAULT_PAGE;
    if (limitRaw !== undefined && limitRaw !== "") {
      const parsed = Number(limitRaw);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_PAGE) {
        throw new BadRequestException({
          statusCode: 400,
          message: "INVALID_LIMIT",
        });
      }
      limit = parsed;
    }
    const cursor = cursorRaw ? decodeCursor(cursorRaw) : null;
    const rows = await this.prisma.work.findMany({
      where: {
        ownerId: userId,
        deletedAt: null,
        ...(kind ? { kind } : {}),
        ...(cursor
          ? {
              OR: [
                { updatedAt: { lt: cursor.updatedAt } },
                { updatedAt: cursor.updatedAt, id: { lt: cursor.id } },
              ],
            }
          : {}),
      },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      include: {
        versions: {
          orderBy: { number: "desc" },
          take: 1,
          include: {
            preset: true,
            _count: { select: { entries: true } },
          },
        },
      },
    });
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const publishedIds = page
      .map((work) => work.publishedVersionId)
      .filter((id): id is string => Boolean(id));
    const publishedVersions = publishedIds.length
      ? await this.prisma.workVersion.findMany({
          where: { id: { in: publishedIds } },
          select: { id: true, number: true },
        })
      : [];
    const publishedNumbers = new Map(
      publishedVersions.map((version) => [version.id, version.number]),
    );
    const items = page.map((work) => {
      const current = work.versions[0];
      const setting = current?.preset ? storedSetting(current.preset) : null;
      return {
        id: work.id,
        kind: work.kind,
        visibility: work.visibility,
        publishedVersionId: work.publishedVersionId,
        publishedVersionNumber: work.publishedVersionId
          ? publishedNumbers.get(work.publishedVersionId) ?? null
          : null,
        moderation: work.moderation,
        moderationReason: work.moderationReason,
        hasUnpublishedChanges:
          work.publishedVersionId !== null &&
          work.draftVersionId !== work.publishedVersionId,
        revision: work.revision,
        title: current?.title ?? "",
        description: current?.description ?? "",
        tags: current ? parseStringArray(current.tags) : [],
        createdAt: work.createdAt.toISOString(),
        updatedAt: work.updatedAt.toISOString(),
        versionId: current?.id ?? null,
        versionNumber: current?.number ?? 0,
        targetSlug: setting?.target.slug ?? null,
        specRef: setting?.target.specRef ?? null,
        stack: setting?.stack ?? null,
        variant: setting?.variant ?? null,
        promptLang: setting?.promptLang ?? null,
        paramCount: setting ? Object.keys(setting.params).length : null,
        entryCount: work.kind === "collection" ? (current?._count.entries ?? 0) : null,
        params: setting?.params ?? null,
      };
    });
    return {
      items,
      nextCursor:
        hasMore && page.length > 0
          ? encodeCursor(page[page.length - 1].updatedAt, page[page.length - 1].id)
          : null,
    };
  }

  async listPresets(userId: string, cursor?: string, limit?: string) {
    return this.listWorks(userId, "preset", cursor, limit);
  }

  async listCollections(userId: string, cursor?: string, limit?: string) {
    return this.listWorks(userId, "collection", cursor, limit);
  }

  private async resolveCurrentTarget(slug: string) {
    const spec = await this.specs.resolve(slug);
    if (!spec) {
      return {
        available: false as const,
        slug,
        specRef: null,
        runtimeRef: null,
        params: null,
      };
    }
    return {
      available: true as const,
      slug: spec.slug,
      specRef: spec.specRef,
      runtimeRef: spec.runtimeRef,
      params: spec.params,
    };
  }

  async getWork(userId: string, workId: string) {
    const work = await this.prisma.work.findFirst({
      where: { id: workId, ownerId: userId, deletedAt: null },
      include: {
        versions: {
          orderBy: { number: "desc" },
          include: { preset: true },
        },
      },
    });
    if (!work) workUnavailable();
    const current =
      work.versions.find((version) => version.id === work.draftVersionId) ??
      work.versions[0];
    if (!current) workUnavailable();
    const published = work.publishedVersionId
      ? work.versions.find((version) => version.id === work.publishedVersionId)
      : undefined;
    const communityState = {
      publishedVersionId: work.publishedVersionId,
      publishedVersionNumber: published?.number ?? null,
      publishedVersionTitle: published?.title ?? null,
      publishedAt: work.firstPublishedAt?.toISOString() ?? null,
      moderation: work.moderation,
      moderationReason: work.moderationReason,
      moderationAt: work.moderationAt?.toISOString() ?? null,
      hasUnpublishedChanges:
        work.publishedVersionId !== null &&
        (work.visibility === "public" ||
          work.visibility === "unlisted") &&
        work.draftVersionId !== work.publishedVersionId,
      sourceChain: await this.access.describeSourceChain(current),
    };

    if (work.kind === "preset") {
      if (!current.preset) workUnavailable();
      const setting = storedSetting(current.preset);
      const currentTarget = await this.resolveCurrentTarget(setting.target.slug);
      const versions: PresetVersionSnapshot[] = work.versions
        .filter((version) => Boolean(version.preset))
        .map((version) => ({
          id: version.id,
          number: version.number,
          title: version.title,
          description: version.description,
          tags: parseStringArray(version.tags),
          changeNote: version.changeNote,
          createdAt: version.createdAt.toISOString(),
          licenseRef: version.licenseRef,
          sourceVersionId: version.sourceVersionId,
          sourceLicenseRef: version.sourceLicenseRef,
          rootRef: version.rootRef,
          setting: storedSetting(version.preset!),
        }));
      return {
        id: work.id,
        kind: "preset" as const,
        visibility: work.visibility,
        revision: work.revision,
        title: current.title,
        description: current.description,
        tags: parseStringArray(current.tags),
        createdAt: work.createdAt.toISOString(),
        updatedAt: work.updatedAt.toISOString(),
        ...communityState,
        currentVersion: versions.find((version) => version.id === current.id)!,
        versions,
        currentTarget,
      };
    }

    if (work.kind !== "collection") workUnavailable();
    const rawEntries = await this.prisma.collectionEntry.findMany({
      where: { collectionVersionId: current.id },
      orderBy: { position: "asc" },
      include: { targetPresetVersion: { select: { number: true } } },
    });
    const notes = await this.prisma.privateNote.findMany({
      where: { ownerId: userId, workId: work.id },
      select: { entryKey: true, text: true },
    });
    const noteMap = new Map(notes.map((note) => [note.entryKey, note.text]));
    const targetPresetIds = [
      ...new Set(
        rawEntries
          .map((entry) => entry.targetWorkId)
          .filter((value): value is string => Boolean(value)),
      ),
    ];
    const targetPresets = targetPresetIds.length
      ? await this.prisma.work.findMany({
          where: {
            id: { in: targetPresetIds },
            kind: "preset",
            deletedAt: null,
          },
          select: {
            id: true,
            ownerId: true,
            versions: {
              orderBy: { number: "desc" },
              take: 1,
              select: { id: true, number: true },
            },
          },
        })
      : [];
    const targetPresetById = new Map(
      targetPresets.map((preset) => [preset.id, preset]),
    );
    const latestPresetVersion = new Map(
      targetPresets
        .filter((preset) => preset.ownerId === userId)
        .map((preset) => [preset.id, preset.versions[0] ?? null]),
    );
    const slugCache = new Map<string, Awaited<ReturnType<typeof this.resolveCurrentTarget>>>();
    const entries: CollectionEntrySnapshot[] = [];
    for (const entry of rawEntries) {
      let settings: EntrySnapshot;
      try {
        settings = JSON.parse(entry.settingsSnapshot) as EntrySnapshot;
      } catch {
        settings = {
          target: {
            kind: "catalog",
            slug: entry.catalogSlug ?? "",
            specRef: "",
            runtimeRef: null,
          },
          params: {},
          stack: "react",
          variant: "full",
          promptLang: "zh",
          title: entry.targetTitle ?? "",
        };
      }
      let available = true;
      let unavailableReason: string | null = null;
      if (entry.targetKind === "preset") {
        const target = entry.targetWorkId
          ? targetPresetById.get(entry.targetWorkId)
          : undefined;
        if (
          !entry.targetWorkId ||
          !entry.targetPresetVersionId ||
          !target
        ) {
          available = false;
          unavailableReason = "PRESET_DELETED";
        } else if (target.ownerId !== userId) {
          const record = await this.access.resolveInternalPublicWork(
            entry.targetWorkId,
          );
          if (
            !record ||
            record.kind !== "preset" ||
            record.versionId !== entry.targetPresetVersionId
          ) {
            available = false;
            unavailableReason = "PRESET_DELETED";
          }
        }
      } else {
        const slug = entry.catalogSlug ?? settings.target.slug;
        let current = slugCache.get(slug);
        if (!current) {
          current = await this.resolveCurrentTarget(slug);
          slugCache.set(slug, current);
        }
        if (!current.available) {
          available = false;
          unavailableReason = "EFFECT_UNAVAILABLE";
        }
      }
      const latest =
        entry.targetWorkId ? latestPresetVersion.get(entry.targetWorkId) ?? null : null;
      entries.push({
        entryKey: entry.entryKey,
        position: entry.position,
        target: {
          kind: entry.targetKind as "effect" | "preset",
          ...(entry.catalogSlug ? { slug: entry.catalogSlug } : {}),
          ...(entry.targetKind === "preset"
            ? {
                presetId: entry.targetWorkId,
                presetVersionId: entry.targetPresetVersionId,
                presetVersionNumber: entry.targetPresetVersion?.number ?? null,
              }
            : {}),
        },
        targetKey: entry.targetKey,
        title: entry.targetTitle ?? settings.title ?? entry.catalogSlug ?? "",
        scene: entry.scene,
        note: noteMap.get(entry.entryKey) ?? "",
        available,
        unavailableReason,
        settings,
        latestPresetVersion: latest
          ? { id: latest.id, number: latest.number }
          : null,
        updateAvailable: Boolean(
          latest &&
            entry.targetPresetVersionId &&
            latest.id !== entry.targetPresetVersionId,
        ),
      });
    }
    return {
      id: work.id,
      kind: "collection" as const,
      visibility: work.visibility,
      revision: work.revision,
      title: current.title,
      description: current.description,
      tags: parseStringArray(current.tags),
      createdAt: work.createdAt.toISOString(),
      updatedAt: work.updatedAt.toISOString(),
      ...communityState,
      currentVersion: {
        id: current.id,
        number: current.number,
        title: current.title,
        description: current.description,
        tags: parseStringArray(current.tags),
        changeNote: current.changeNote,
        createdAt: current.createdAt.toISOString(),
        entries,
      },
      versions: work.versions.map((version) => ({
        id: version.id,
        number: version.number,
        title: version.title,
        description: version.description,
        tags: parseStringArray(version.tags),
        changeNote: version.changeNote,
        createdAt: version.createdAt.toISOString(),
      })),
    };
  }

  async getPreset(userId: string, presetId: string) {
    const work = await this.getWork(userId, presetId);
    if (work.kind !== "preset") workUnavailable();
    return work;
  }

  async getCollection(userId: string, collectionId: string) {
    const work = await this.getWork(userId, collectionId);
    if (work.kind !== "collection") workUnavailable();
    return work;
  }

  async listVersions(userId: string, workId: string) {
    const work = await this.getWork(userId, workId);
    return { items: work.versions };
  }

  async getVersion(userId: string, workId: string, versionId: string) {
    const work = await this.prisma.work.findFirst({
      where: { id: workId, ownerId: userId, deletedAt: null },
      select: { kind: true },
    });
    if (!work) workUnavailable();
    const version = await this.prisma.workVersion.findFirst({
      where: { id: versionId, workId },
      include: { preset: true },
    });
    if (!version) workUnavailable();
    if (work.kind === "preset") {
      if (!version.preset) workUnavailable();
      return {
        id: version.id,
        workId,
        number: version.number,
        title: version.title,
        description: version.description,
        tags: parseStringArray(version.tags),
        changeNote: version.changeNote,
        createdAt: version.createdAt.toISOString(),
        setting: storedSetting(version.preset),
      };
    }
    const entries = await this.prisma.collectionEntry.findMany({
      where: { collectionVersionId: version.id },
      orderBy: { position: "asc" },
      include: { targetPresetVersion: { select: { number: true } } },
    });
    return {
      id: version.id,
      workId,
      number: version.number,
      title: version.title,
      description: version.description,
      tags: parseStringArray(version.tags),
      changeNote: version.changeNote,
      createdAt: version.createdAt.toISOString(),
      entries: entries.map((entry) => ({
        entryKey: entry.entryKey,
        position: entry.position,
        target: {
          kind: entry.targetKind,
          slug: entry.catalogSlug,
          presetId: entry.targetWorkId,
          presetVersionId: entry.targetPresetVersionId,
          presetVersionNumber: entry.targetPresetVersion?.number ?? null,
        },
        targetKey: entry.targetKey,
        title: entry.targetTitle,
        scene: entry.scene,
        settings: JSON.parse(entry.settingsSnapshot) as EntrySnapshot,
      })),
    };
  }

  async updateNote(
    userId: string,
    workId: string,
    entryKey: string,
    rawBody: unknown,
  ) {
    const input = parseBody(noteSchema, rawBody);
    const { work, current } = await this.loadOwnedWork(this.prisma, userId, workId);
    if (work.kind !== "collection") workUnavailable();
    const entry = await this.prisma.collectionEntry.findFirst({
      where: { collectionVersionId: current.id, entryKey },
      select: { id: true },
    });
    if (!entry) workUnavailable();
    const updatedAt = new Date();
    if (!input.text) {
      await this.prisma.$transaction([
        this.prisma.privateNote.deleteMany({
          where: { ownerId: userId, workId, entryKey },
        }),
        this.prisma.work.update({
          where: { id: workId },
          data: { updatedAt },
        }),
      ]);
      return { entryKey, text: "", updatedAt: updatedAt.toISOString() };
    }
    const note = await this.prisma.privateNote.upsert({
      where: {
        ownerId_workId_entryKey: { ownerId: userId, workId, entryKey },
      },
      update: { text: input.text },
      create: {
        id: newId("note"),
        ownerId: userId,
        workId,
        entryKey,
        text: input.text,
      },
    });
    await this.prisma.work.update({
      where: { id: workId },
      data: { updatedAt },
    });
    return {
      entryKey,
      text: note.text,
      updatedAt: note.updatedAt.toISOString(),
    };
  }

  async deleteNote(userId: string, workId: string, entryKey: string) {
    return this.updateNote(userId, workId, entryKey, { text: "" });
  }

  async listNotes(userId: string, workId: string) {
    const work = await this.prisma.work.findFirst({
      where: { id: workId, ownerId: userId, deletedAt: null },
      select: { id: true, kind: true },
    });
    if (!work) workUnavailable();
    if (work.kind !== "collection") workUnavailable();
    const notes = await this.prisma.privateNote.findMany({
      where: { ownerId: userId, workId },
      select: { entryKey: true, text: true, updatedAt: true },
    });
    return {
      items: notes.map((note) => ({
        entryKey: note.entryKey,
        text: note.text,
        updatedAt: note.updatedAt.toISOString(),
      })),
    };
  }

  async getImpact(userId: string, workId: string) {
    const { work, current } = await this.loadOwnedWork(this.prisma, userId, workId);
    let affectedCollections: Array<{ id: string; title: string; entries: number }> = [];
    if (work.kind === "preset") {
      const references = await this.prisma.collectionEntry.findMany({
        where: { targetWorkId: workId },
        select: {
          entryKey: true,
          collectionVersion: {
            select: {
              id: true,
              title: true,
              work: {
                select: { id: true, ownerId: true, draftVersionId: true },
              },
            },
          },
        },
      });
      const grouped = new Map<string, { id: string; title: string; entries: number }>();
      for (const reference of references) {
        const collectionWork = reference.collectionVersion.work;
        if (
          collectionWork.ownerId === userId &&
          collectionWork.draftVersionId === reference.collectionVersion.id
        ) {
          const item = grouped.get(collectionWork.id) ?? {
            id: collectionWork.id,
            title: reference.collectionVersion.title,
            entries: 0,
          };
          item.entries += 1;
          grouped.set(collectionWork.id, item);
        }
      }
      affectedCollections = [...grouped.values()];
    }
    return {
      workId,
      kind: work.kind,
      revision: work.revision,
      title: current.title,
      affectedCollections,
      sharedLinks: [] as string[],
    };
  }

  async deleteWork(
    userId: string,
    workId: string,
    expectedRevisionRaw: unknown,
    expectedKind?: "preset" | "collection",
  ) {
    const expectedRevision = Number(expectedRevisionRaw);
    if (
      expectedRevisionRaw === undefined ||
      !Number.isInteger(expectedRevision) ||
      expectedRevision < 1
    ) {
      throw new BadRequestException({
        statusCode: 400,
        message: "EXPECTED_REVISION_REQUIRED",
      });
    }
    return this.prisma.$transaction(async (tx) => {
      const work = await tx.work.findFirst({
        where: { id: workId, ownerId: userId, deletedAt: null },
        select: { id: true, kind: true, revision: true },
      });
      if (!work) workUnavailable();
      if (expectedKind && work.kind !== expectedKind) workUnavailable();
      if (work.revision !== expectedRevision) {
        revisionConflict(
          work.kind === "preset" ? "preset" : "collection",
          work.revision,
        );
      }
      if (work.kind === "preset") {
        await tx.collectionEntry.updateMany({
          where: { targetWorkId: workId },
          data: { targetWorkId: null, targetPresetVersionId: null },
        });
      }
      const deleted = await tx.work.deleteMany({
        where: { id: workId, ownerId: userId, revision: expectedRevision },
      });
      if (deleted.count !== 1) revisionConflict(work.kind === "preset" ? "preset" : "collection", work.revision);
      return { ok: true, id: workId, kind: work.kind };
    });
  }

  async getSpec(slug: string) {
    const spec = await this.specs.resolve(slug);
    if (!spec) {
      throw new NotFoundException({
        statusCode: 404,
        message: "EFFECT_UNAVAILABLE",
      });
    }
    return spec;
  }
}
