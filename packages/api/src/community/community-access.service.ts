import {
  BadRequestException,
  Injectable,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { AssetSpecRegistry } from "../assets/spec-registry.service";
import { PrismaService } from "../prisma/prisma.service";
import {
  validateParams,
  type Setting,
} from "../assets/assets.validation";
import type { AssetParams, EntrySnapshot, PresetSnapshot } from "../assets/types";
import { isCommunityEnabled, isSharingEnabled } from "./community.config";
import { normalizeHandle } from "./community.validation";
import {
  RESERVED_LICENSE,
  type InternalPublicRecord,
  type PublicAuthor,
  type PublicCollectionEntry,
  type PublicCollectionWork,
  type PublicPresetWork,
  type PublicProfile,
  type PublicSetting,
  type PublicSourceLink,
  type PublicWork,
  type PublicWorkSummary,
  type CoverKey,
} from "./types";

type AccessDb = Pick<
  Prisma.TransactionClient,
  | "work"
  | "workVersion"
  | "creatorProfile"
  | "distribution"
  | "user"
  | "catalogItem"
  | "collectionEntry"
>;

type StoredSetting = {
  catalogSlug: string;
  specRef: string;
  runtimeRef: string | null;
  params: string;
  stack: string;
  variant: string;
  promptLang: string;
};

function parseParams(raw: string): AssetParams {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const out: AssetParams = {};
    for (const [key, item] of Object.entries(value)) {
      if (typeof item === "number" || typeof item === "boolean") out[key] = item;
    }
    return out;
  } catch {
    return {};
  }
}

function parseTags(raw: string): string[] {
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function toPublicSetting(row: StoredSetting): PublicSetting {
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

function parseEntrySnapshot(raw: string): EntrySnapshot | null {
  try {
    const value = JSON.parse(raw) as Partial<EntrySnapshot>;
    if (
      !value ||
      !value.target ||
      value.target.kind !== "catalog" ||
      typeof value.target.slug !== "string" ||
      !value.params ||
      typeof value.params !== "object"
    ) {
      return null;
    }
    return value as EntrySnapshot;
  } catch {
    return null;
  }
}

function toPublicSettingFromSnapshot(snapshot: EntrySnapshot): PublicSetting {
  return {
    target: {
      kind: "catalog",
      slug: snapshot.target.slug,
      specRef: snapshot.target.specRef,
      runtimeRef: snapshot.target.runtimeRef,
    },
    params: snapshot.params,
    stack: snapshot.stack,
    variant: snapshot.variant,
    promptLang: snapshot.promptLang,
  };
}

function encodePublicCursor(date: Date, id: string): string {
  return Buffer.from(JSON.stringify({ d: date.toISOString(), i: id })).toString(
    "base64url",
  );
}

function decodePublicCursor(raw: string): { date: Date; id: string } {
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8"),
    ) as { d?: unknown; i?: unknown };
    if (typeof parsed.d !== "string" || typeof parsed.i !== "string") {
      throw new Error("bad cursor");
    }
    const date = new Date(parsed.d);
    if (Number.isNaN(date.getTime()) || !parsed.i) throw new Error("bad cursor");
    return { date, id: parsed.i };
  } catch {
    throw new BadRequestException({
      statusCode: 400,
      message: "INVALID_CURSOR",
    });
  }
}

@Injectable()
export class CommunityAccessService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly specs: AssetSpecRegistry,
  ) {}

  private db(db?: AccessDb): AccessDb {
    return db ?? this.prisma;
  }

  async getAuthor(
    userId: string,
    db?: AccessDb,
  ): Promise<PublicAuthor | null> {
    const profile = await this.db(db).creatorProfile.findUnique({
      where: { userId },
      include: { user: { select: { avatarUrl: true } } },
    });
    if (!profile || profile.status !== "active") return null;
    return {
      handle: profile.handle,
      displayName: profile.displayName?.trim() || `@${profile.handle}`,
      avatarUrl:
        profile.avatarRef === "account" ? profile.user.avatarUrl : null,
    };
  }

  async describeSourceChain(
    version: { sourceVersionId: string | null },
    db?: AccessDb,
  ): Promise<PublicSourceLink[]> {
    const chain: PublicSourceLink[] = [];
    const seen = new Set<string>();
    let nextId = version.sourceVersionId;
    const sourceDb = this.db(db);
    for (let depth = 0; depth < 6 && nextId; depth += 1) {
      if (seen.has(nextId)) break;
      seen.add(nextId);
      const source = await sourceDb.workVersion.findUnique({
        where: { id: nextId },
        include: {
          work: {
            select: {
              id: true,
              kind: true,
              ownerId: true,
              visibility: true,
              moderation: true,
              deletedAt: true,
              publishedVersionId: true,
            },
          },
        },
      });
      if (!source || !source.work || source.work.deletedAt) {
        chain.push({ available: false });
        break;
      }
      const work = source.work;
      const author = await this.getAuthor(work.ownerId, sourceDb);
      const available = Boolean(
        (work.kind === "preset" || work.kind === "collection") &&
          work.visibility === "public" &&
          work.moderation === "ok" &&
          work.publishedVersionId === source.id &&
          author,
      );
      if (!available || !author) {
        chain.push({ available: false });
        break;
      }
      chain.push({
        available: true,
        kind: work.kind as "preset" | "collection",
        workId: work.id,
        handle: author.handle,
        displayName: author.displayName,
        title: source.title,
        versionNumber: source.number,
        licenseRef: source.licenseRef,
      });
      nextId = source.sourceVersionId;
    }
    return chain;
  }

  private async validatePublishedPreset(
    version: {
      preset: StoredSetting | null;
    },
    db: AccessDb,
  ): Promise<{ setting: PublicSetting; spec: NonNullable<Awaited<ReturnType<AssetSpecRegistry["resolve"]>>> } | null> {
    if (!version.preset) return null;
    const setting = toPublicSetting(version.preset);
    const spec = await this.specs.resolve(setting.target.slug, db);
    if (!spec) return null;
    if (validateParams(spec, setting.params).length > 0) return null;
    return { setting, spec };
  }

  private async buildCollectionEntries(
    versionId: string,
    db: AccessDb,
  ): Promise<
    Array<{
      entryKey: string;
      title: string;
      scene: string;
      setting: PublicSetting;
      targetKind: "effect" | "preset";
      catalogSlug: string;
      targetWorkId: string | null;
      targetPresetVersionId: string | null;
      targetVersionRef: string;
      targetKey: string;
      targetTitle: string;
      settingsSnapshot: string;
    }>
  > {
    const rows = await db.collectionEntry.findMany({
      where: { collectionVersionId: versionId },
      orderBy: { position: "asc" },
    });
    const out = [];
    const presetCache = new Map<string, boolean>();
    for (const row of rows) {
      const snapshot = parseEntrySnapshot(row.settingsSnapshot);
      if (!snapshot) continue;
      const setting = toPublicSettingFromSnapshot(snapshot);
      const slug = row.catalogSlug ?? setting.target.slug;
      const spec = await this.specs.resolve(slug, db);
      if (!spec || validateParams(spec, setting.params).length > 0) continue;
      if (row.targetKind === "preset") {
        if (!row.targetWorkId || !row.targetPresetVersionId) continue;
        const cacheKey = `${row.targetWorkId}:${row.targetPresetVersionId}`;
        let valid = presetCache.get(cacheKey);
        if (valid === undefined) {
          const targetWork = await db.work.findFirst({
            where: {
              id: row.targetWorkId,
              kind: "preset",
              visibility: "public",
              moderation: "ok",
              deletedAt: null,
              publishedVersionId: row.targetPresetVersionId,
            },
            select: { id: true, ownerId: true },
          });
          if (!targetWork) {
            valid = false;
          } else {
            const author = await this.getAuthor(targetWork.ownerId, db);
            if (!author) {
              valid = false;
            } else {
              const targetVersion = await db.workVersion.findFirst({
                where: { id: row.targetPresetVersionId, workId: targetWork.id },
                include: { preset: true },
              });
              valid = Boolean(
                targetVersion &&
                  (await this.validatePublishedPreset(targetVersion, db)),
              );
            }
          }
          presetCache.set(cacheKey, valid);
        }
        if (!valid) continue;
      }
      out.push({
        entryKey: row.entryKey,
        title: snapshot.title || row.targetTitle || slug,
        scene: row.scene,
        setting,
        targetKind: row.targetKind as "effect" | "preset",
        catalogSlug: slug,
        targetWorkId: row.targetWorkId,
        targetPresetVersionId: row.targetPresetVersionId,
        targetVersionRef: row.targetVersionRef ?? "default",
        targetKey: row.targetKey,
        targetTitle: row.targetTitle ?? snapshot.title ?? slug,
        settingsSnapshot: row.settingsSnapshot,
      });
    }
    return out;
  }

  async resolveInternalPublicWork(
    workId: string,
    db?: AccessDb,
  ): Promise<InternalPublicRecord | null> {
    const readDb = this.db(db);
    const work = await readDb.work.findFirst({
      where: { id: workId, deletedAt: null },
      include: {
        versions: {
          include: { preset: true },
        },
      },
    });
    if (
      !work ||
      work.visibility !== "public" ||
      work.moderation !== "ok" ||
      !work.publishedVersionId ||
      !work.firstPublishedAt
    ) {
      return null;
    }
    const version = work.versions.find(
      (item) => item.id === work.publishedVersionId,
    );
    if (!version) return null;
    const author = await this.getAuthor(work.ownerId, readDb);
    if (!author) return null;
    const distribution = await readDb.distribution.findFirst({
      where: {
        workId: work.id,
        versionId: version.id,
        channel: "public",
        active: true,
      },
      orderBy: { publishedAt: "desc" },
    });
    if (!distribution) return null;
    const licenseRef = version.licenseRef || RESERVED_LICENSE;
    const sourceChain = await this.describeSourceChain(version, readDb);
    if (work.kind === "preset") {
      const checked = await this.validatePublishedPreset(version, readDb);
      if (!checked) return null;
      return {
        kind: "preset",
        workId: work.id,
        versionId: version.id,
        versionNumber: version.number,
        title: version.title,
        description: version.description,
        tags: parseTags(version.tags),
        licenseRef,
        remixAllowed: licenseRef === "fc-remix-attribution",
        publishedAt: distribution.publishedAt,
        updatedAt: version.createdAt,
        author,
        sourceChain,
        setting: checked.setting,
        spec: {
          slug: checked.spec.slug,
          specRef: checked.spec.specRef,
          runtimeRef: checked.spec.runtimeRef,
          params: checked.spec.params,
        },
        sourceVersionId: version.sourceVersionId,
        sourceRootRef: version.rootRef,
      };
    }
    if (work.kind === "collection") {
      const entries = await this.buildCollectionEntries(version.id, readDb);
      if (entries.length === 0) return null;
      return {
        kind: "collection",
        workId: work.id,
        versionId: version.id,
        versionNumber: version.number,
        title: version.title,
        description: version.description,
        tags: parseTags(version.tags),
        licenseRef,
        remixAllowed: false,
        publishedAt: distribution.publishedAt,
        updatedAt: version.createdAt,
        author,
        sourceChain,
        sourceRootRef: version.rootRef,
        entries,
      };
    }
    return null;
  }

  getPublicWork = async (
    workId: string,
    db?: AccessDb,
  ): Promise<PublicWork | null> => {
    if (!isCommunityEnabled()) return null;
    const internal = await this.resolveInternalPublicWork(workId, db);
    return internal ? this.projectPublicWork(internal) : null;
  };

  async getCopyablePublicWork(
    workId: string,
    db?: AccessDb,
  ): Promise<InternalPublicRecord | null> {
    if (!isCommunityEnabled()) return null;
    return this.resolveInternalPublicWork(workId, db);
  }

  projectPublicWork = (internal: InternalPublicRecord): PublicWork => {
    const summary = this.toPublicSummary(internal);
    if (internal.kind === "preset") {
      const changedFromDefaults = internal.spec.params
        .filter((param) => internal.setting.params[param.key] !== param.default)
        .map((param) => ({
          key: param.key,
          value: internal.setting.params[param.key] ?? param.default,
          defaultValue: param.default,
        }));
      return {
        ...summary,
        kind: "preset",
        setting: internal.setting,
        changedFromDefaults,
      } satisfies PublicPresetWork;
    }
    return {
      ...summary,
      kind: "collection",
      entries: internal.entries.map((entry) => ({
        key: entry.entryKey,
        title: entry.title,
        scene: entry.scene,
        setting: entry.setting,
      })),
    } satisfies PublicCollectionWork;
  };

  toPublicSummary = (internal: InternalPublicRecord): PublicWorkSummary => {
    const source = internal.sourceChain[0] ?? null;
    return {
      id: internal.workId,
      kind: internal.kind,
      title: internal.title,
      description: internal.description,
      tags: internal.tags,
      versionNumber: internal.versionNumber,
      licenseRef: internal.licenseRef,
      remixAllowed: internal.remixAllowed,
      publishedAt: internal.publishedAt.toISOString(),
      updatedAt: internal.updatedAt.toISOString(),
      author: internal.author,
      source,
      sourceChain: internal.sourceChain,
      itemCount: internal.kind === "collection" ? internal.entries.length : null,
    };
  };

  async getPublicProfile(
    rawHandle: string,
    db?: AccessDb,
  ): Promise<PublicProfile | null> {
    if (!isSharingEnabled()) return null;
    const readDb = this.db(db);
    const profile = await readDb.creatorProfile.findFirst({
      where: { handle: normalizeHandle(rawHandle), status: "active" },
      include: { user: { select: { avatarUrl: true } } },
    });
    if (!profile) return null;
    const works = isCommunityEnabled()
      ? (
          await this.listPublicWorks(
            { ownerId: profile.userId, limit: 50 },
            readDb,
          )
        ).items
      : [];
    return {
      handle: profile.handle,
      displayName: profile.displayName?.trim() || `@${profile.handle}`,
      bio: profile.bio,
      avatarUrl:
        profile.avatarRef === "account" ? profile.user.avatarUrl : null,
      coverKey: profile.coverKey as CoverKey,
      links: {
        githubUrl: profile.githubUrl,
        websiteUrl: profile.websiteUrl,
      },
      workCount: works.length,
      works,
    };
  }

  async listPublicWorks(
    filters: {
      kind?: "preset" | "collection";
      ownerId?: string;
      cursor?: string;
      limit?: number;
    } = {},
    db?: AccessDb,
  ): Promise<{ items: PublicWorkSummary[]; nextCursor: string | null }> {
    if (!isCommunityEnabled()) return { items: [], nextCursor: null };
    const readDb = this.db(db);
    const limit = Math.min(Math.max(filters.limit ?? 20, 1), 50);
    const cursor = filters.cursor
      ? decodePublicCursor(filters.cursor)
      : null;
    const items: PublicWorkSummary[] = [];
    let scan = cursor;
    let lastReturned: { date: Date; id: string } | null = null;
    let exhausted = false;
    while (items.length < limit && !exhausted) {
      const where: Prisma.WorkWhereInput = {
        visibility: "public",
        moderation: "ok",
        deletedAt: null,
        publishedVersionId: { not: null },
        firstPublishedAt: { not: null },
        ...(filters.kind ? { kind: filters.kind } : {}),
        ...(filters.ownerId ? { ownerId: filters.ownerId } : {}),
        ...(scan
          ? {
              OR: [
                { firstPublishedAt: { lt: scan.date } },
                { firstPublishedAt: scan.date, id: { lt: scan.id } },
              ],
            }
          : {}),
      };
      const take = Math.max(limit - items.length + 8, 16);
      const rows = await readDb.work.findMany({
        where,
        orderBy: [{ firstPublishedAt: "desc" }, { id: "desc" }],
        take,
        select: { id: true, firstPublishedAt: true },
      });
      if (rows.length === 0) {
        exhausted = true;
        break;
      }
      for (const row of rows) {
        const internal = await this.resolveInternalPublicWork(row.id, readDb);
        if (!internal) continue;
        if (items.length >= limit) {
          exhausted = true;
          break;
        }
        items.push(this.toPublicSummary(internal));
        lastReturned = {
          date: row.firstPublishedAt ?? internal.publishedAt,
          id: row.id,
        };
      }
      if (items.length >= limit) break;
      if (rows.length < take) {
        exhausted = true;
        break;
      }
      const last = rows[rows.length - 1];
      scan = {
        date: last.firstPublishedAt ?? new Date(0),
        id: last.id,
      };
    }
    const nextCursor =
      items.length === limit && lastReturned
        ? encodePublicCursor(lastReturned.date, lastReturned.id)
        : null;
    return { items, nextCursor };
  }

  async isPublicPresetVersion(
    workId: string,
    versionId: string,
    db?: AccessDb,
  ): Promise<boolean> {
    if (!isCommunityEnabled()) return false;
    const record = await this.resolveInternalPublicWork(workId, db);
    return Boolean(
      record &&
        record.kind === "preset" &&
        record.versionId === versionId,
    );
  }

  async publicEntrySettingsValid(
    setting: PresetSnapshot,
    db?: AccessDb,
  ): Promise<boolean> {
    const spec = await this.specs.resolve(setting.target.slug, db);
    return Boolean(spec && validateParams(spec, setting.params as AssetParams).length === 0);
  }

  async getActiveVersionForShare(
    workId: string,
    versionId: string,
    db?: AccessDb,
  ): Promise<{
    work: {
      id: string;
      ownerId: string;
      kind: string;
      moderation: string;
      deletedAt: Date | null;
    };
    version: {
      id: string;
      number: number;
      title: string;
      description: string;
      tags: string;
      preset: StoredSetting | null;
    };
    entries: Array<{
      entryKey: string;
      title: string;
      scene: string;
      setting: PublicSetting;
      targetKind: "preset" | "effect";
      targetWorkId: string | null;
      targetPresetVersionId: string | null;
    }>;
  } | null> {
    const readDb = this.db(db);
    const work = await readDb.work.findFirst({
      where: { id: workId, deletedAt: null },
      select: { id: true, ownerId: true, kind: true, moderation: true, deletedAt: true },
    });
    if (!work || work.moderation !== "ok") return null;
    const version = await readDb.workVersion.findFirst({
      where: { id: versionId, workId },
      include: { preset: true },
    });
    if (!version) return null;
    if (work.kind === "preset") {
      if (!version.preset) return null;
      return {
        work,
        version: {
          id: version.id,
          number: version.number,
          title: version.title,
          description: version.description,
          tags: version.tags,
          preset: version.preset,
        },
        entries: [],
      };
    }
    if (work.kind !== "collection") return null;
    const rows = await readDb.collectionEntry.findMany({
      where: { collectionVersionId: version.id },
      orderBy: { position: "asc" },
    });
    const entries = [];
    for (const row of rows) {
      const snapshot = parseEntrySnapshot(row.settingsSnapshot);
      if (!snapshot) continue;
      const spec = await this.specs.resolve(
        row.catalogSlug ?? snapshot.target.slug,
        readDb,
      );
      if (!spec) continue;
      entries.push({
        entryKey: row.entryKey,
        title: snapshot.title || row.targetTitle || spec.slug,
        scene: row.scene,
        setting: toPublicSettingFromSnapshot(snapshot),
        targetKind: row.targetKind as "preset" | "effect",
        targetWorkId: row.targetWorkId,
        targetPresetVersionId: row.targetPresetVersionId,
      });
    }
    return {
      work,
      version: {
        id: version.id,
        number: version.number,
        title: version.title,
        description: version.description,
        tags: version.tags,
        preset: null,
      },
      entries,
    };
  }

  publicCollectionEntry(setting: PublicSetting, title: string, scene: string, key: string): PublicCollectionEntry {
    return { key, title, scene, setting };
  }

  toSetting(row: StoredSetting): Setting {
    const setting = toPublicSetting(row);
    return {
      slug: setting.target.slug,
      specRef: setting.target.specRef,
      runtimeRef: setting.target.runtimeRef ?? "",
      params: setting.params,
      stack: setting.stack,
      variant: setting.variant,
      promptLang: setting.promptLang,
    };
  }
}
