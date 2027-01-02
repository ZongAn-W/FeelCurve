import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { createHash, randomBytes } from "node:crypto";
import { AssetSpecRegistry } from "../assets/spec-registry.service";
import { AssetsService } from "../assets/assets.service";
import {
  validateParams,
  type Setting,
} from "../assets/assets.validation";
import type { AssetParams, EntrySnapshot } from "../assets/types";
import { PrismaService } from "../prisma/prisma.service";
import { isCommunityEnabled, isSharingEnabled } from "./community.config";
import { CommunityAccessService } from "./community-access.service";
import {
  parseCommunity,
  publishSchema,
  resolveShareSchema,
  rotateShareSchema,
  shareSchema,
  withdrawSchema,
} from "./community.validation";
import {
  REMIX_LICENSE,
  type PublicSetting,
  type SharedWorkView,
} from "./types";

type Tx = Prisma.TransactionClient;

function newId(prefix: string): string {
  return `${prefix}_${randomBytes(12).toString("hex")}`;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function parseSnapshot(raw: string): EntrySnapshot | null {
  try {
    const value = JSON.parse(raw) as EntrySnapshot;
    if (!value?.target || value.target.kind !== "catalog" || !value.params) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

function publicSetting(setting: Setting): PublicSetting {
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

@Injectable()
export class DistributionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: CommunityAccessService,
    private readonly assets: AssetsService,
    private readonly specs: AssetSpecRegistry,
  ) {}

  private async loadOwnedWithVersions(
    db: Tx | PrismaService,
    userId: string,
    workId: string,
  ) {
    const work = await db.work.findFirst({
      where: { id: workId, ownerId: userId, deletedAt: null },
      include: {
        versions: {
          orderBy: { number: "desc" },
          include: {
            preset: true,
            entries: { orderBy: { position: "asc" } },
          },
        },
      },
    });
    if (!work) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    return work;
  }

  private findVersion(
    work: Awaited<ReturnType<DistributionService["loadOwnedWithVersions"]>>,
    versionId?: string,
  ) {
    const version =
      work.versions.find((item) => item.id === versionId) ??
      work.versions.find((item) => item.id === work.draftVersionId) ??
      work.versions[0];
    if (!version || (versionId && version.id !== versionId)) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    return version;
  }

  private async collectionBlockers(
    db: Tx | PrismaService,
    entries: Array<{
      entryKey: string;
      position: number;
      targetKind: string;
      catalogSlug: string | null;
      targetWorkId: string | null;
      targetPresetVersionId: string | null;
      settingsSnapshot: string;
    }>,
  ) {
    const blockers: Array<{
      code: string;
      entryKey?: string;
      position?: number;
    }> = [];
    if (entries.length === 0) {
      blockers.push({ code: "EMPTY_COLLECTION" });
      return blockers;
    }
    const specCache = new Map<string, Awaited<ReturnType<AssetSpecRegistry["resolve"]>>>();
    for (const entry of entries) {
      const snapshot = parseSnapshot(entry.settingsSnapshot);
      const slug = entry.catalogSlug ?? snapshot?.target.slug ?? "";
      let spec = specCache.get(slug);
      if (spec === undefined) {
        spec = await this.specs.resolve(slug, db as Prisma.TransactionClient);
        specCache.set(slug, spec);
      }
      const snapshotValid = Boolean(
        spec && snapshot && validateParams(spec, snapshot.params).length === 0,
      );
      let valid = snapshotValid;
      if (valid && entry.targetKind === "preset") {
        valid = false;
        if (entry.targetWorkId && entry.targetPresetVersionId) {
          const target = await db.work.findFirst({
            where: {
              id: entry.targetWorkId,
              kind: "preset",
              visibility: "public",
              moderation: "ok",
              deletedAt: null,
              publishedVersionId: entry.targetPresetVersionId,
            },
            select: { id: true, ownerId: true },
          });
          if (target) {
            const author = await this.access.getAuthor(target.ownerId, db);
            if (author) {
              const targetVersion = await db.workVersion.findFirst({
                where: { id: entry.targetPresetVersionId, workId: target.id },
                include: { preset: true },
              });
              if (targetVersion?.preset) {
                const targetSetting = this.access.toSetting(targetVersion.preset);
                const targetSpec = await this.specs.resolve(
                  targetSetting.slug,
                  db as Prisma.TransactionClient,
                );
                valid = Boolean(
                  targetSpec &&
                    validateParams(targetSpec, targetSetting.params).length === 0,
                );
              }
            }
          }
        }
      }
      if (!valid) {
        blockers.push({
          code: "NON_PUBLIC_ENTRIES",
          entryKey: entry.entryKey,
          position: entry.position,
        });
      }
    }
    return blockers;
  }

  async publishPreview(userId: string, workId: string, versionId?: string) {
    const work = await this.loadOwnedWithVersions(this.prisma, userId, workId);
    const version = this.findVersion(work, versionId);
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
      select: { status: true, handle: true },
    });
    const blockers: Array<{
      code: string;
      entryKey?: string;
      position?: number;
    }> = [];
    if (!profile || profile.status !== "active") {
      blockers.push({ code: "PROFILE_REQUIRED" });
    }
    if (work.moderation !== "ok") {
      blockers.push({ code: "MODERATION_BLOCKED" });
    }
    if (work.kind === "preset") {
      if (!version.preset) {
        blockers.push({ code: "TARGET_UNAVAILABLE" });
      } else {
        const setting = this.access.toSetting(version.preset);
        const spec = await this.specs.resolve(setting.slug);
        if (!spec) blockers.push({ code: "TARGET_UNAVAILABLE" });
        else if (validateParams(spec, setting.params).length > 0) {
          blockers.push({ code: "INVALID_SETTINGS" });
        }
      }
    } else {
      blockers.push(
        ...(await this.collectionBlockers(this.prisma, version.entries)),
      );
    }
    const sourceChain = await this.access.describeSourceChain(version);
    return {
      workId: work.id,
      kind: work.kind,
      title: version.title,
      versionId: version.id,
      versionNumber: version.number,
      revision: work.revision,
      visibility: work.visibility,
      publishedVersionId: work.publishedVersionId,
      moderation: work.moderation,
      moderationReason: work.moderationReason,
      hasSource: Boolean(version.sourceVersionId),
      changeNote: version.changeNote,
      licenseRef: version.licenseRef,
      remixAllowed: version.licenseRef === REMIX_LICENSE,
      sourceChain,
      profileHandle: profile?.handle ?? null,
      blockers,
      eligible: blockers.length === 0,
      publicPath: work.kind === "preset" ? `/p/${work.id}` : `/c/${work.id}`,
    };
  }

  async publish(
    userId: string,
    workId: string,
    rawBody: unknown,
    key?: string,
  ) {
    if (!isCommunityEnabled()) {
      throw new ForbiddenException("COMMUNITY_DISABLED");
    }
    return this.assets.runIdempotent(
      userId,
      "work.publish",
      key,
      { workId, ...((rawBody as object) ?? {}) },
      async (tx) => {
        const input = parseCommunity(publishSchema, rawBody);
        const work = await this.loadOwnedWithVersions(tx, userId, workId);
        const version = this.findVersion(work, input.versionId);
        if (work.revision !== input.expectedRevision) {
          throw new ConflictException({
            statusCode: 409,
            message: "REVISION_CONFLICT",
            resource: work.kind === "preset" ? "preset" : "collection",
            currentRevision: work.revision,
          });
        }
        const profile = await tx.creatorProfile.findUnique({
          where: { userId },
          select: { status: true },
        });
        if (!profile || profile.status !== "active") {
          throw new ConflictException({
            statusCode: 409,
            message: "PROFILE_REQUIRED",
          });
        }
        if (work.moderation !== "ok") {
          throw new ConflictException({
            statusCode: 409,
            message: "MODERATION_BLOCKED",
          });
        }
        if (work.kind === "preset") {
          if (!version.preset) {
            throw new NotFoundException({
              statusCode: 404,
              message: "TARGET_UNAVAILABLE",
            });
          }
          const setting = this.access.toSetting(version.preset);
          const spec = await this.specs.resolve(setting.slug, tx);
          if (!spec) {
            throw new NotFoundException({
              statusCode: 404,
              message: "TARGET_UNAVAILABLE",
            });
          }
          const issues = validateParams(spec, setting.params);
          if (issues.length > 0) {
            throw new BadRequestException({
              statusCode: 400,
              message: "INVALID_SETTINGS",
              issues,
            });
          }
        } else {
          const blockers = await this.collectionBlockers(tx, version.entries);
          if (blockers.length > 0) {
            const empty = blockers.some(
              (item) => item.code === "EMPTY_COLLECTION",
            );
            throw new ConflictException({
              statusCode: 409,
              message: empty ? "EMPTY_COLLECTION" : "NON_PUBLIC_ENTRIES",
              blockers: blockers.filter((item) => item.code !== "EMPTY_COLLECTION"),
            });
          }
        }
        const changeNote =
          input.changeNote?.trim() || version.changeNote?.trim() || "";
        if (version.sourceVersionId && !changeNote) {
          throw new BadRequestException({
            statusCode: 400,
            message: "CHANGE_NOTE_REQUIRED",
          });
        }
        const now = new Date();
        await tx.workVersion.update({
          where: { id: version.id },
          data: {
            licenseRef: input.licenseRef,
            ...(changeNote ? { changeNote } : {}),
          },
        });
        await tx.distribution.updateMany({
          where: { workId: work.id, active: true },
          data: { active: false, endedAt: now },
        });
        await tx.shareGrant.updateMany({
          where: { workId: work.id, revokedAt: null },
          data: { revokedAt: now },
        });
        const updated = await tx.work.updateMany({
          where: {
            id: work.id,
            ownerId: userId,
            revision: work.revision,
          },
          data: {
            visibility: "public",
            publishedVersionId: version.id,
            firstPublishedAt: work.firstPublishedAt ?? now,
            revision: { increment: 1 },
          },
        });
        if (updated.count !== 1) {
          throw new ConflictException({
            statusCode: 409,
            message: "REVISION_CONFLICT",
            resource: work.kind === "preset" ? "preset" : "collection",
            currentRevision: work.revision,
          });
        }
        await tx.distribution.create({
          data: {
            id: newId("dist"),
            workId: work.id,
            versionId: version.id,
            channel: "public",
            active: true,
            publishedAt: now,
            createdBy: userId,
          },
        });
        return {
          id: work.id,
          kind: work.kind,
          visibility: "public" as const,
          revision: work.revision + 1,
          versionId: version.id,
          versionNumber: version.number,
          publishedAt: now.toISOString(),
          licenseRef: input.licenseRef,
          remixAllowed: input.licenseRef === REMIX_LICENSE,
          publicPath: work.kind === "preset" ? `/p/${work.id}` : `/c/${work.id}`,
        };
      },
    );
  }

  async withdraw(userId: string, workId: string, rawBody: unknown) {
    const input = parseCommunity(withdrawSchema, rawBody);
    return this.prisma.$transaction(async (tx) => {
      const work = await tx.work.findFirst({
        where: { id: workId, ownerId: userId, deletedAt: null },
        select: {
          id: true,
          kind: true,
          visibility: true,
          revision: true,
          publishedVersionId: true,
        },
      });
      if (!work) {
        throw new NotFoundException({
          statusCode: 404,
          message: "WORK_UNAVAILABLE",
        });
      }
      if (work.revision !== input.expectedRevision) {
        throw new ConflictException({
          statusCode: 409,
          message: "REVISION_CONFLICT",
          resource: work.kind === "preset" ? "preset" : "collection",
          currentRevision: work.revision,
        });
      }
      if (work.visibility !== "public") {
        throw new ConflictException({
          statusCode: 409,
          message: "NOT_PUBLISHED",
        });
      }
      const now = new Date();
      await tx.distribution.updateMany({
        where: { workId, active: true },
        data: { active: false, endedAt: now },
      });
      await tx.shareGrant.updateMany({
        where: { workId, revokedAt: null },
        data: { revokedAt: now },
      });
      const updated = await tx.work.updateMany({
        where: { id: workId, ownerId: userId, revision: work.revision },
        data: {
          visibility: "private",
          publishedVersionId: null,
          revision: { increment: 1 },
        },
      });
      if (updated.count !== 1) {
        throw new ConflictException({
          statusCode: 409,
          message: "REVISION_CONFLICT",
          resource: work.kind === "preset" ? "preset" : "collection",
          currentRevision: work.revision,
        });
      }
      return {
        id: workId,
        visibility: "private" as const,
        revision: work.revision + 1,
        withdrawnAt: now.toISOString(),
      };
    });
  }

  async listShares(userId: string, workId: string) {
    const work = await this.prisma.work.findFirst({
      where: { id: workId, ownerId: userId, deletedAt: null },
      select: { id: true, visibility: true, revision: true },
    });
    if (!work) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    const now = new Date();
    if (work.visibility === "unlisted") {
      const activeCount = await this.prisma.shareGrant.count({
        where: {
          workId,
          revokedAt: null,
          expiresAt: { gt: now },
        },
      });
      if (activeCount === 0) {
        await this.prisma.work.updateMany({
          where: { id: workId, ownerId: userId, visibility: "unlisted" },
          data: { visibility: "private", revision: { increment: 1 } },
        });
        work.visibility = "private";
        work.revision += 1;
      }
    }
    const shares = await this.prisma.shareGrant.findMany({
      where: { workId },
      orderBy: { createdAt: "desc" },
      include: {
        entries: true,
        version: { select: { number: true, title: true } },
      },
    });
    return {
      visibility: work.visibility,
      revision: work.revision,
      items: shares.map((share) => {
        const status = share.revokedAt
          ? "revoked"
          : share.expiresAt <= now
            ? "expired"
            : "active";
        return {
          id: share.id,
          versionId: share.versionId,
          versionNumber: share.version.number,
          versionTitle: share.version.title,
          status,
          createdAt: share.createdAt.toISOString(),
          expiresAt: share.expiresAt.toISOString(),
          revokedAt: share.revokedAt?.toISOString() ?? null,
          lastResolvedAt: share.lastResolvedAt?.toISOString() ?? null,
          approvedEntries: share.entries
            .filter((entry) => !entry.revokedAt)
            .map((entry) => ({
              entryKey: entry.entryKey,
              approvedVersionId: entry.approvedVersionId,
              revokedAt: null,
            })),
          revokedEntries: share.entries
            .filter((entry) => entry.revokedAt)
            .map((entry) => ({
              entryKey: entry.entryKey,
              approvedVersionId: entry.approvedVersionId,
              revokedAt: entry.revokedAt?.toISOString() ?? null,
            })),
        };
      }),
    };
  }

  async createShare(userId: string, workId: string, rawBody: unknown) {
    if (!isSharingEnabled()) {
      throw new ForbiddenException("SHARING_DISABLED");
    }
    const input = parseCommunity(shareSchema, rawBody);
    return this.prisma.$transaction(async (tx) => {
      const work = await this.loadOwnedWithVersions(tx, userId, workId);
      if (work.visibility === "public") {
        throw new ConflictException({
          statusCode: 409,
          message: "WORK_IS_PUBLIC",
        });
      }
      if (work.moderation !== "ok") {
        throw new ConflictException({
          statusCode: 409,
          message: "MODERATION_BLOCKED",
        });
      }
      const version = this.findVersion(work, input.versionId);
      const selected = new Set(input.entryKeys ?? []);
      const versionKeys = new Set(version.entries.map((entry) => entry.entryKey));
      for (const key of selected) {
        if (!versionKeys.has(key)) {
          throw new BadRequestException({
            statusCode: 400,
            message: "INVALID_SHARE_ENTRY",
            entryKey: key,
          });
        }
      }
      const approved: Array<{ entryKey: string; approvedVersionId: string }> = [];
      if (work.kind === "preset") {
        if (!version.preset) {
          throw new NotFoundException({
            statusCode: 404,
            message: "TARGET_UNAVAILABLE",
          });
        }
        const setting = this.access.toSetting(version.preset);
        const spec = await this.specs.resolve(setting.slug, tx);
        if (!spec || validateParams(spec, setting.params).length > 0) {
          throw new NotFoundException({
            statusCode: 404,
            message: "TARGET_UNAVAILABLE",
          });
        }
      } else {
        let valid = 0;
        for (const entry of version.entries) {
          const snapshot = parseSnapshot(entry.settingsSnapshot);
          const slug = entry.catalogSlug ?? snapshot?.target.slug ?? "";
          const spec = await this.specs.resolve(slug, tx);
          if (!spec || !snapshot || validateParams(spec, snapshot.params).length > 0) {
            continue;
          }
          if (entry.targetKind === "effect") {
            valid += 1;
            continue;
          }
          if (!entry.targetWorkId || !entry.targetPresetVersionId) continue;
          const target = await tx.work.findFirst({
            where: { id: entry.targetWorkId, kind: "preset", deletedAt: null },
            select: {
              id: true,
              ownerId: true,
              visibility: true,
              moderation: true,
              publishedVersionId: true,
            },
          });
          if (!target || target.moderation !== "ok") continue;
          const targetVersion = await tx.workVersion.findFirst({
            where: {
              id: entry.targetPresetVersionId,
              workId: target.id,
            },
            include: { preset: true },
          });
          if (!targetVersion?.preset) continue;
          const targetSetting = this.access.toSetting(targetVersion.preset);
          const targetSpec = await this.specs.resolve(targetSetting.slug, tx);
          if (!targetSpec || validateParams(targetSpec, targetSetting.params).length > 0) {
            continue;
          }
          const isPublicCurrent =
            target.visibility === "public" &&
            target.publishedVersionId === entry.targetPresetVersionId;
          if (isPublicCurrent) {
            valid += 1;
            continue;
          }
          if (
            target.ownerId === userId &&
            selected.has(entry.entryKey)
          ) {
            valid += 1;
            approved.push({
              entryKey: entry.entryKey,
              approvedVersionId: entry.targetPresetVersionId,
            });
          }
        }
        if (valid === 0) {
          throw new ConflictException({
            statusCode: 409,
            message: "EMPTY_SHARE",
          });
        }
      }

      const now = new Date();
      const token = randomBytes(32).toString("base64url");
      const expiresAt = new Date(
        now.getTime() + input.expiresInDays * 24 * 60 * 60 * 1000,
      );
      const shareId = newId("sh");
      await tx.shareGrant.create({
        data: {
          id: shareId,
          workId: work.id,
          versionId: version.id,
          createdBy: userId,
          tokenDigest: hashToken(token),
          expiresAt,
        },
      });
      if (approved.length > 0) {
        await tx.shareEntry.createMany({
          data: approved.map((entry) => ({
            id: newId("she"),
            shareId,
            entryKey: entry.entryKey,
            approvedVersionId: entry.approvedVersionId,
          })),
        });
      }
      if (work.visibility === "private") {
        const updated = await tx.work.updateMany({
          where: {
            id: work.id,
            ownerId: userId,
            revision: work.revision,
          },
          data: { visibility: "unlisted", revision: { increment: 1 } },
        });
        if (updated.count !== 1) {
          throw new ConflictException({
            statusCode: 409,
            message: "REVISION_CONFLICT",
            resource: work.kind === "preset" ? "preset" : "collection",
            currentRevision: work.revision,
          });
        }
      }
      return {
        id: shareId,
        token,
        path: `/s#${token}`,
        expiresAt: expiresAt.toISOString(),
        createdAt: now.toISOString(),
        versionId: version.id,
        versionNumber: version.number,
        workId: work.id,
        workVisibility: "unlisted" as const,
        workRevision:
          work.visibility === "private" ? work.revision + 1 : work.revision,
        approvedEntryKeys: approved.map((entry) => entry.entryKey),
      };
    });
  }

  async rotateShare(userId: string, shareId: string, rawBody: unknown) {
    if (!isSharingEnabled()) {
      throw new ForbiddenException("SHARING_DISABLED");
    }
    const input = parseCommunity(rotateShareSchema, rawBody);
    const now = new Date();
    return this.prisma.$transaction(async (tx) => {
      const share = await tx.shareGrant.findFirst({
        where: { id: shareId, work: { ownerId: userId, deletedAt: null } },
        include: { work: { select: { moderation: true } } },
      });
      if (!share) {
        throw new NotFoundException({
          statusCode: 404,
          message: "SHARE_UNAVAILABLE",
        });
      }
      if (share.revokedAt) {
        throw new ConflictException({
          statusCode: 409,
          message: "SHARE_REVOKED",
        });
      }
      if (share.work.moderation !== "ok") {
        throw new ConflictException({
          statusCode: 409,
          message: "MODERATION_BLOCKED",
        });
      }
      const token = randomBytes(32).toString("base64url");
      const expiresAt = input.expiresInDays
        ? new Date(now.getTime() + input.expiresInDays * 24 * 60 * 60 * 1000)
        : share.expiresAt > now
          ? share.expiresAt
          : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      await tx.shareGrant.update({
        where: { id: share.id },
        data: { tokenDigest: hashToken(token), expiresAt },
      });
      return {
        id: share.id,
        token,
        path: `/s#${token}`,
        expiresAt: expiresAt.toISOString(),
      };
    });
  }

  async revokeShare(userId: string, shareId: string) {
    const now = new Date();
    return this.prisma.$transaction(async (tx) => {
      const share = await tx.shareGrant.findFirst({
        where: { id: shareId, work: { ownerId: userId, deletedAt: null } },
        include: { work: { select: { id: true, kind: true, visibility: true } } },
      });
      if (!share) {
        throw new NotFoundException({
          statusCode: 404,
          message: "SHARE_UNAVAILABLE",
        });
      }
      if (!share.revokedAt) {
        await tx.shareGrant.update({
          where: { id: share.id },
          data: { revokedAt: now },
        });
      }
      let visibility = share.work.visibility;
      if (visibility === "unlisted") {
        const active = await tx.shareGrant.count({
          where: {
            workId: share.work.id,
            revokedAt: null,
            expiresAt: { gt: now },
          },
        });
        if (active === 0) {
          await tx.work.updateMany({
            where: { id: share.work.id, ownerId: userId, visibility: "unlisted" },
            data: { visibility: "private", revision: { increment: 1 } },
          });
          visibility = "private";
        }
      }
      return {
        ok: true,
        id: share.id,
        revokedAt: share.revokedAt?.toISOString() ?? now.toISOString(),
        workVisibility: visibility,
      };
    });
  }

  async revokeShareEntry(userId: string, shareId: string, entryKey: string) {
    const share = await this.prisma.shareGrant.findFirst({
      where: { id: shareId, work: { ownerId: userId, deletedAt: null } },
      select: { id: true, revokedAt: true },
    });
    if (!share) {
      throw new NotFoundException({
        statusCode: 404,
        message: "SHARE_UNAVAILABLE",
      });
    }
    const entry = await this.prisma.shareEntry.findUnique({
      where: { shareId_entryKey: { shareId, entryKey } },
    });
    if (!entry) {
      throw new NotFoundException({
        statusCode: 404,
        message: "SHARE_ENTRY_UNAVAILABLE",
      });
    }
    const now = entry.revokedAt ?? new Date();
    if (!entry.revokedAt) {
      await this.prisma.shareEntry.update({
        where: { id: entry.id },
        data: { revokedAt: now },
      });
    }
    return {
      ok: true,
      shareId,
      entryKey,
      revokedAt: now.toISOString(),
    };
  }

  async resolveShare(rawBody: unknown): Promise<SharedWorkView> {
    if (!isSharingEnabled()) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    const input = parseCommunity(resolveShareSchema, rawBody);
    const digest = hashToken(input.token);
    const share = await this.prisma.shareGrant.findUnique({
      where: { tokenDigest: digest },
      include: {
        work: { select: { id: true, ownerId: true, visibility: true, moderation: true, deletedAt: true } },
        version: { select: { id: true } },
        entries: true,
      },
    });
    const now = new Date();
    if (
      !share ||
      share.revokedAt ||
      share.expiresAt <= now ||
      share.work.deletedAt ||
      share.work.moderation !== "ok" ||
      share.work.visibility !== "unlisted"
    ) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    const record = await this.access.getActiveVersionForShare(
      share.workId,
      share.versionId,
    );
    if (!record) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    const expiresAt = share.expiresAt.toISOString();
    if (record.work.kind === "preset") {
      if (!record.version.preset) {
        throw new NotFoundException({
          statusCode: 404,
          message: "WORK_UNAVAILABLE",
        });
      }
      const setting = this.access.toSetting(record.version.preset);
      const spec = await this.specs.resolve(setting.slug);
      if (!spec || validateParams(spec, setting.params).length > 0) {
        throw new NotFoundException({
          statusCode: 404,
          message: "WORK_UNAVAILABLE",
        });
      }
      await this.prisma.shareGrant.update({
        where: { id: share.id },
        data: { lastResolvedAt: now },
      });
      return {
        mode: "share",
        kind: "preset",
        title: record.version.title,
        description: record.version.description,
        tags: JSON.parse(record.version.tags || "[]") as string[],
        versionNumber: record.version.number,
        expiresAt,
        canCopyPrompt: true,
        canSaveToSpace: false,
        canRemix: false,
        setting: publicSetting(setting),
      };
    }
    const activeEntries = new Map(
      share.entries
        .filter(
          (entry) =>
            !entry.revokedAt &&
            entry.approvedVersionId !== null,
        )
        .map((entry) => [entry.entryKey, entry.approvedVersionId!]),
    );
    const publicCache = new Map<string, boolean>();
    const outputEntries: Array<{
      key: string;
      title: string;
      scene: string;
      setting: PublicSetting;
    }> = [];
    for (const entry of record.entries) {
      const spec = await this.specs.resolve(entry.setting.target.slug);
      if (!spec || validateParams(spec, entry.setting.params).length > 0) {
        continue;
      }
      if (entry.targetKind === "effect") {
        outputEntries.push({
          key: entry.entryKey,
          title: entry.title,
          scene: entry.scene,
          setting: entry.setting,
        });
        continue;
      }
      if (!entry.targetWorkId || !entry.targetPresetVersionId) continue;
      const approved = activeEntries.get(entry.entryKey);
      if (approved === entry.targetPresetVersionId) {
        const target = await this.prisma.work.findFirst({
          where: {
            id: entry.targetWorkId,
            ownerId: share.work.ownerId,
            kind: "preset",
            deletedAt: null,
            moderation: "ok",
          },
          select: { id: true },
        });
        if (!target) continue;
        const targetVersion = await this.prisma.workVersion.findFirst({
          where: {
            id: entry.targetPresetVersionId,
            workId: target.id,
          },
          include: { preset: true },
        });
        if (!targetVersion?.preset) continue;
        const targetSetting = this.access.toSetting(targetVersion.preset);
        const targetSpec = await this.specs.resolve(targetSetting.slug);
        if (
          !targetSpec ||
          validateParams(targetSpec, targetSetting.params).length > 0
        ) {
          continue;
        }
        outputEntries.push({
          key: entry.entryKey,
          title: entry.title,
          scene: entry.scene,
          setting: entry.setting,
        });
        continue;
      }
      const cacheKey = `${entry.targetWorkId}:${entry.targetPresetVersionId}`;
      let isPublic = publicCache.get(cacheKey);
      if (isPublic === undefined) {
        const publicRecord = await this.access.resolveInternalPublicWork(
          entry.targetWorkId,
        );
        isPublic = Boolean(
          publicRecord &&
            publicRecord.kind === "preset" &&
            publicRecord.versionId === entry.targetPresetVersionId,
        );
        publicCache.set(cacheKey, isPublic);
      }
      if (isPublic) {
        outputEntries.push({
          key: entry.entryKey,
          title: entry.title,
          scene: entry.scene,
          setting: entry.setting,
        });
      }
    }
    await this.prisma.shareGrant.update({
      where: { id: share.id },
      data: { lastResolvedAt: now },
    });
    return {
      mode: "share",
      kind: "collection",
      title: record.version.title,
      description: record.version.description,
      tags: JSON.parse(record.version.tags || "[]") as string[],
      versionNumber: record.version.number,
      expiresAt,
      canCopyPrompt: true,
      canSaveToSpace: false,
      canRemix: false,
      entries: outputEntries,
    };
  }
}
