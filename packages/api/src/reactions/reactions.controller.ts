import {
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import { AuthGuard } from "../auth/auth.guard";
import { CurrentUserId } from "../auth/current-user.decorator";
import { readSessionUserId } from "../auth/session";
import { ReactionsService } from "./reactions.service";

@Controller()
export class ReactionsController {
  constructor(
    private readonly reactions: ReactionsService,
    private readonly jwt: JwtService,
  ) {}

  @Get("effects/:slug/reactions")
  async get(@Param("slug") slug: string, @Req() request: Request) {
    const userId = await readSessionUserId(request, this.jwt);
    return this.reactions.getForEffect(slug, userId);
  }

  @Put("effects/:slug/favorite")
  @UseGuards(AuthGuard)
  favorite(@Param("slug") slug: string, @CurrentUserId() userId: string) {
    return this.reactions.setFavorite(userId, slug, true);
  }

  @Delete("effects/:slug/favorite")
  @UseGuards(AuthGuard)
  unfavorite(@Param("slug") slug: string, @CurrentUserId() userId: string) {
    return this.reactions.setFavorite(userId, slug, false);
  }

  @Put("effects/:slug/like")
  @UseGuards(AuthGuard)
  like(@Param("slug") slug: string, @CurrentUserId() userId: string) {
    return this.reactions.setLike(userId, slug, true);
  }

  @Delete("effects/:slug/like")
  @UseGuards(AuthGuard)
  unlike(@Param("slug") slug: string, @CurrentUserId() userId: string) {
    return this.reactions.setLike(userId, slug, false);
  }

  @Get("me/favorites")
  @UseGuards(AuthGuard)
  async favorites(@CurrentUserId() userId: string) {
    return { slugs: await this.reactions.listFavoriteSlugs(userId) };
  }
}
