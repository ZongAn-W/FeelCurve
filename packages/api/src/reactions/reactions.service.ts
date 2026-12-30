import {
  BadRequestException,
  Injectable,
  Optional,
  UnauthorizedException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { GrowthService } from "../analytics/growth.service";

type ReactionTracking = { visitorId?: string; sessionId?: string; locale?: string };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 80;

export interface EffectReactions {
  slug: string;
  favoriteCount: number;
  likeCount: number;
  favorited: boolean;
  liked: boolean;
}

function assertSlug(slug: string): string {
  if (slug.length > MAX_SLUG_LENGTH || !SLUG_PATTERN.test(slug)) {
    throw new BadRequestException("INVALID_EFFECT_SLUG");
  }
  return slug;
}

function rethrowMissingUser(caught: unknown): never {
  if (
    caught instanceof Prisma.PrismaClientKnownRequestError &&
    caught.code === "P2003"
  ) {
    throw new UnauthorizedException("UNAUTHENTICATED");
  }
  throw caught;
}

@Injectable()
export class ReactionsService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly growth?: GrowthService,
  ) {}

  async getForEffect(
    rawSlug: string,
    userId: string | null,
  ): Promise<EffectReactions> {
    const slug = assertSlug(rawSlug);
    const [favoriteCount, likeCount, favorite, like] = await Promise.all([
      this.prisma.effectFavorite.count({ where: { slug } }),
      this.prisma.effectLike.count({ where: { slug } }),
      userId
        ? this.prisma.effectFavorite.findUnique({
            where: { userId_slug: { userId, slug } },
            select: { id: true },
          })
        : null,
      userId
        ? this.prisma.effectLike.findUnique({
            where: { userId_slug: { userId, slug } },
            select: { id: true },
          })
        : null,
    ]);

    return {
      slug,
      favoriteCount,
      likeCount,
      favorited: Boolean(favorite),
      liked: Boolean(like),
    };
  }

  async setFavorite(
    userId: string,
    rawSlug: string,
    active: boolean,
    tracking?: ReactionTracking,
  ): Promise<EffectReactions> {
    const slug = assertSlug(rawSlug);
    let changed = false;
    if (active) {
      const existing = await this.prisma.effectFavorite.findUnique({
        where: { userId_slug: { userId, slug } },
        select: { id: true },
      });
      if (!existing) {
        try {
          await this.prisma.effectFavorite.create({ data: { userId, slug } });
          changed = true;
        } catch (caught) {
          rethrowMissingUser(caught);
        }
      }
    } else {
      const result = await this.prisma.effectFavorite.deleteMany({ where: { userId, slug } });
      changed = result.count > 0;
    }
    if (changed) {
      await this.growth?.recordReactionEvent({ userId, ...tracking, slug, kind: "favorite", active });
    }
    return this.getForEffect(slug, userId);
  }

  async setLike(
    userId: string,
    rawSlug: string,
    active: boolean,
    tracking?: ReactionTracking,
  ): Promise<EffectReactions> {
    const slug = assertSlug(rawSlug);
    let changed = false;
    if (active) {
      const existing = await this.prisma.effectLike.findUnique({
        where: { userId_slug: { userId, slug } },
        select: { id: true },
      });
      if (!existing) {
        try {
          await this.prisma.effectLike.create({ data: { userId, slug } });
          changed = true;
        } catch (caught) {
          rethrowMissingUser(caught);
        }
      }
    } else {
      const result = await this.prisma.effectLike.deleteMany({ where: { userId, slug } });
      changed = result.count > 0;
    }
    if (changed) {
      await this.growth?.recordReactionEvent({ userId, ...tracking, slug, kind: "like", active });
    }
    return this.getForEffect(slug, userId);
  }

  async listFavoriteSlugs(userId: string): Promise<string[]> {
    const rows = await this.prisma.effectFavorite.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { slug: true },
    });
    return rows.map((row) => row.slug);
  }
}
