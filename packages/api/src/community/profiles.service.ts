import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { PrismaService } from "../prisma/prisma.service";
import { isSharingEnabled, isCommunityEnabled } from "./community.config";
import {
  isValidHandle,
  normalizeHandle,
  parseCommunity,
  profileSchema,
  RESERVED_HANDLES,
} from "./community.validation";
import { CommunityAccessService } from "./community-access.service";
import type { PublicProfile } from "./types";

function newId(prefix: string): string {
  return `${prefix}_${randomBytes(12).toString("hex")}`;
}

const closeSchema = z
  .object({
    expectedRevision: z.number().int().positive(),
    confirm: z.literal(true),
  })
  .strict();

const reopenSchema = z
  .object({
    expectedRevision: z.number().int().positive(),
  })
  .strict();

@Injectable()
export class ProfilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: CommunityAccessService,
  ) {}

  async getMine(userId: string) {
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
      include: { user: { select: { avatarUrl: true } } },
    });
    if (!profile) return { profile: null };
    const [publicCount, activeShareCount] = await Promise.all([
      this.prisma.work.count({
        where: {
          ownerId: userId,
          visibility: "public",
          moderation: "ok",
          deletedAt: null,
          publishedVersionId: { not: null },
        },
      }),
      this.prisma.shareGrant.count({
        where: {
          work: { ownerId: userId },
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
      }),
    ]);
    return {
      profile: {
        id: profile.id,
        handle: profile.handle,
        displayName: profile.displayName,
        bio: profile.bio,
        coverKey: profile.coverKey,
        githubUrl: profile.githubUrl,
        websiteUrl: profile.websiteUrl,
        useAccountAvatar: profile.avatarRef === "account",
        accountAvatarUrl: profile.user.avatarUrl,
        status: profile.status,
        revision: profile.revision,
        closedAt: profile.closedAt?.toISOString() ?? null,
        publicWorkCount: publicCount,
        activeShareCount,
      },
    };
  }

  async saveProfile(userId: string, rawBody: unknown) {
    if (!isSharingEnabled()) {
      throw new ForbiddenException("SHARING_DISABLED");
    }
    const input = parseCommunity(profileSchema, rawBody);
    const existing = await this.prisma.creatorProfile.findUnique({
      where: { userId },
    });
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });
    if (!user) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    if (!existing) {
      if (!isSharingEnabled()) {
        throw new ForbiddenException("SHARING_DISABLED");
      }
      if (!input.handle) {
        throw new BadRequestException({
          statusCode: 400,
          message: "HANDLE_REQUIRED",
        });
      }
      const handle = normalizeHandle(input.handle);
      if (!isValidHandle(handle)) {
        throw new BadRequestException({
          statusCode: 400,
          message: "HANDLE_INVALID",
        });
      }
      if (RESERVED_HANDLES.has(handle)) {
        throw new ConflictException({
          statusCode: 409,
          message: "HANDLE_RESERVED",
        });
      }
      try {
        await this.prisma.creatorProfile.create({
          data: {
            id: newId("pr"),
            userId,
            handle,
            displayName: input.displayName?.trim() || null,
            bio: input.bio ?? "",
            coverKey: input.coverKey ?? "none",
            githubUrl: input.githubUrl ?? null,
            websiteUrl: input.websiteUrl ?? null,
            avatarRef: input.useAccountAvatar ? "account" : null,
            status: "active",
            revision: 1,
          },
        });
      } catch (caught) {
        if (
          caught instanceof Prisma.PrismaClientKnownRequestError &&
          caught.code === "P2002"
        ) {
          const mine = await this.prisma.creatorProfile.findUnique({
            where: { userId },
          });
          if (mine) {
            throw new ConflictException({
              statusCode: 409,
              message: "PROFILE_EXISTS",
            });
          }
          throw new ConflictException({
            statusCode: 409,
            message: "HANDLE_TAKEN",
          });
        }
        throw caught;
      }
      return this.getMine(userId);
    }

    if (input.handle && normalizeHandle(input.handle) !== existing.handle) {
      throw new ConflictException({
        statusCode: 409,
        message: "HANDLE_IMMUTABLE",
      });
    }
    if (input.expectedRevision === undefined) {
      throw new BadRequestException({
        statusCode: 400,
        message: "EXPECTED_REVISION_REQUIRED",
      });
    }
    if (input.expectedRevision !== existing.revision) {
      throw new ConflictException({
        statusCode: 409,
        message: "REVISION_CONFLICT",
        resource: "profile",
        currentRevision: existing.revision,
      });
    }
    const updated = await this.prisma.creatorProfile.updateMany({
      where: { id: existing.id, revision: existing.revision },
      data: {
        ...(input.displayName !== undefined
          ? { displayName: input.displayName?.trim() || null }
          : {}),
        ...(input.bio !== undefined ? { bio: input.bio } : {}),
        ...(input.coverKey !== undefined ? { coverKey: input.coverKey } : {}),
        ...(input.githubUrl !== undefined
          ? { githubUrl: input.githubUrl }
          : {}),
        ...(input.websiteUrl !== undefined
          ? { websiteUrl: input.websiteUrl }
          : {}),
        ...(input.useAccountAvatar !== undefined
          ? { avatarRef: input.useAccountAvatar ? "account" : null }
          : {}),
        revision: { increment: 1 },
      },
    });
    if (updated.count !== 1) {
      const current = await this.prisma.creatorProfile.findUnique({
        where: { id: existing.id },
        select: { revision: true },
      });
      throw new ConflictException({
        statusCode: 409,
        message: "REVISION_CONFLICT",
        resource: "profile",
        currentRevision: current?.revision ?? existing.revision,
      });
    }
    return this.getMine(userId);
  }

  async getImpact(userId: string) {
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException({
        statusCode: 404,
        message: "PROFILE_UNAVAILABLE",
      });
    }
    const works = await this.prisma.work.findMany({
      where: {
        ownerId: userId,
        deletedAt: null,
        OR: [
          { visibility: "public" },
          { visibility: "unlisted" },
          { publishedVersionId: { not: null } },
        ],
      },
      include: {
        versions: {
          orderBy: { number: "desc" },
          take: 1,
          select: { title: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });
    const now = new Date();
    const shares = await this.prisma.shareGrant.findMany({
      where: {
        work: { ownerId: userId },
        revokedAt: null,
        expiresAt: { gt: now },
      },
      select: { workId: true, expiresAt: true },
    });
    return {
      profileRevision: profile.revision,
      publicWorks: works
        .filter((work) => work.visibility === "public")
        .map((work) => ({
          id: work.id,
          kind: work.kind,
          title: work.versions[0]?.title ?? "",
        })),
      unlistedWorks: works
        .filter((work) => work.visibility === "unlisted")
        .map((work) => ({
          id: work.id,
          kind: work.kind,
          title: work.versions[0]?.title ?? "",
        })),
      activeShares: shares.length,
      shareExpiresAt: shares
        .map((share) => share.expiresAt.toISOString())
        .sort()[0] ?? null,
    };
  }

  async closeProfile(userId: string, rawBody: unknown) {
    const input = parseCommunity(closeSchema, rawBody);
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException({
        statusCode: 404,
        message: "PROFILE_UNAVAILABLE",
      });
    }
    if (profile.revision !== input.expectedRevision) {
      throw new ConflictException({
        statusCode: 409,
        message: "REVISION_CONFLICT",
        resource: "profile",
        currentRevision: profile.revision,
      });
    }
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.creatorProfile.updateMany({
        where: { id: profile.id, revision: profile.revision },
        data: {
          status: "closed",
          closedAt: now,
          revision: { increment: 1 },
        },
      });
      if (updated.count !== 1) {
        throw new ConflictException({
          statusCode: 409,
          message: "REVISION_CONFLICT",
          resource: "profile",
          currentRevision: profile.revision,
        });
      }
      await tx.shareGrant.updateMany({
        where: { work: { ownerId: userId }, revokedAt: null },
        data: { revokedAt: now },
      });
      await tx.distribution.updateMany({
        where: { work: { ownerId: userId }, active: true },
        data: { active: false, endedAt: now },
      });
      await tx.work.updateMany({
        where: {
          ownerId: userId,
          OR: [
            { visibility: { in: ["public", "unlisted"] } },
            { publishedVersionId: { not: null } },
          ],
        },
        data: {
          visibility: "private",
          publishedVersionId: null,
          revision: { increment: 1 },
        },
      });
    });
    return this.getMine(userId);
  }

  async reopenProfile(userId: string, rawBody: unknown) {
    const input = parseCommunity(reopenSchema, rawBody);
    if (!isSharingEnabled()) {
      throw new ForbiddenException("SHARING_DISABLED");
    }
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException({
        statusCode: 404,
        message: "PROFILE_UNAVAILABLE",
      });
    }
    if (profile.status === "active") {
      throw new ConflictException({
        statusCode: 409,
        message: "PROFILE_ALREADY_ACTIVE",
      });
    }
    if (profile.revision !== input.expectedRevision) {
      throw new ConflictException({
        statusCode: 409,
        message: "REVISION_CONFLICT",
        resource: "profile",
        currentRevision: profile.revision,
      });
    }
    const updated = await this.prisma.creatorProfile.updateMany({
      where: { id: profile.id, revision: profile.revision },
      data: { status: "active", closedAt: null, revision: { increment: 1 } },
    });
    if (updated.count !== 1) {
      throw new ConflictException({
        statusCode: 409,
        message: "REVISION_CONFLICT",
        resource: "profile",
        currentRevision: profile.revision,
      });
    }
    return this.getMine(userId);
  }

  async getPublicProfile(handle: string): Promise<PublicProfile | null> {
    return this.access.getPublicProfile(handle);
  }
}
