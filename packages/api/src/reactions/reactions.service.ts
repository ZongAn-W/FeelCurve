import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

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
  constructor(private readonly prisma: PrismaService) {}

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
  ): Promise<EffectReactions> {
    const slug = assertSlug(rawSlug);
    if (active) {
      try {
        await this.prisma.effectFavorite.upsert({
          where: { userId_slug: { userId, slug } },
          create: { userId, slug },
          update: {},
        });
      } catch (caught) {
        rethrowMissingUser(caught);
      }
    } else {
      await this.prisma.effectFavorite.deleteMany({ where: { userId, slug } });
    }
    return this.getForEffect(slug, userId);
  }

  async setLike(
    userId: string,
    rawSlug: string,
    active: boolean,
  ): Promise<EffectReactions> {
    const slug = assertSlug(rawSlug);
    if (active) {
      try {
        await this.prisma.effectLike.upsert({
          where: { userId_slug: { userId, slug } },
          create: { userId, slug },
          update: {},
        });
      } catch (caught) {
        rethrowMissingUser(caught);
      }
    } else {
      await this.prisma.effectLike.deleteMany({ where: { userId, slug } });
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
