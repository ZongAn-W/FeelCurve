import {
  BadRequestException,
  Injectable,
  Optional,
  UnauthorizedException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs,catalogActive } from "../copies/catalog";
import { GrowthService } from "../analytics/growth.service";

type ReactionTracking = { visitorId?: string; sessionId?: string; locale?: string };
type ReactionStore = {
  create(args: { data: { userId: string; slug: string } }): Promise<unknown>;
  deleteMany(args: { where: { userId: string; slug: string } }): Promise<{ count: number }>;
};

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
  if ((catalogActive&&!liveSlugs.has(slug)) || slug.length > MAX_SLUG_LENGTH || !SLUG_PATTERN.test(slug)) {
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

function isUniqueConstraintError(caught: unknown): boolean {
  return (
    caught instanceof Prisma.PrismaClientKnownRequestError &&
    caught.code === "P2002"
  );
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
    return this.setReaction(this.prisma.effectFavorite, "favorite", userId, rawSlug, active, tracking);
  }

  async setLike(
    userId: string,
    rawSlug: string,
    active: boolean,
    tracking?: ReactionTracking,
  ): Promise<EffectReactions> {
    return this.setReaction(this.prisma.effectLike, "like", userId, rawSlug, active, tracking);
  }

  private async setReaction(
    store: ReactionStore,
    kind: "favorite" | "like",
    userId: string,
    rawSlug: string,
    active: boolean,
    tracking?: ReactionTracking,
  ): Promise<EffectReactions> {
    const slug = assertSlug(rawSlug);
    let changed = false;
    if (active) {
      try {
        await store.create({ data: { userId, slug } });
        changed = true;
      } catch (caught) {
        // A concurrent request may have inserted the same reaction between
        // nothing and this insert. Keep the existing row and only report a
        // change by the request that actually created it.
        if (!isUniqueConstraintError(caught)) rethrowMissingUser(caught);
      }
    } else {
      const result = await store.deleteMany({ where: { userId, slug } });
      changed = result.count > 0;
    }
    if (changed) {
      await this.growth?.recordReactionEvent({ userId, ...tracking, slug, kind, active });
    }
    return this.getForEffect(slug, userId);
  }

  async listFavoriteSlugs(userId: string): Promise<string[]> {
    const rows = await this.prisma.effectFavorite.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { slug: true },
    });
    return rows.map((row) => row.slug).filter(slug=>!catalogActive||liveSlugs.has(slug));
  }

  async listLikeSlugs(userId: string): Promise<string[]> {
    const rows = await this.prisma.effectLike.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { slug: true },
    });
    return rows.map((row) => row.slug).filter(slug=>!catalogActive||liveSlugs.has(slug));
  }
}
