import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard";
import { CurrentUserId } from "../auth/current-user.decorator";
import { AssetsService } from "../assets/assets.service";
import { PrivateAssetsInterceptor } from "../assets/private-assets.interceptor";
import { CommunityAccessService } from "./community-access.service";
import { CommunityService } from "./community.service";
import { DistributionService } from "./distribution.service";
import { ProfilesService } from "./profiles.service";

@Controller("me")
@UseGuards(AuthGuard)
@UseInterceptors(PrivateAssetsInterceptor)
export class MeProfileController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get("profile")
  getMine(@CurrentUserId() userId: string) {
    return this.profiles.getMine(userId);
  }

  @Put("profile")
  save(@CurrentUserId() userId: string, @Body() body: unknown) {
    return this.profiles.saveProfile(userId, body ?? {});
  }

  @Get("profile/impact")
  impact(@CurrentUserId() userId: string) {
    return this.profiles.getImpact(userId);
  }

  @Post("profile/close")
  @HttpCode(HttpStatus.OK)
  close(@CurrentUserId() userId: string, @Body() body: unknown) {
    return this.profiles.closeProfile(userId, body ?? {});
  }

  @Post("profile/reopen")
  @HttpCode(HttpStatus.OK)
  reopen(@CurrentUserId() userId: string, @Body() body: unknown) {
    return this.profiles.reopenProfile(userId, body ?? {});
  }
}

@Controller("profiles")
@UseInterceptors(PrivateAssetsInterceptor)
export class PublicProfileController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get(":handle")
  async get(@Param("handle") handle: string) {
    const profile = await this.profiles.getPublicProfile(handle);
    if (!profile) {
      throw new NotFoundException({
        statusCode: 404,
        message: "PROFILE_UNAVAILABLE",
      });
    }
    return profile;
  }
}

@Controller("me")
@UseGuards(AuthGuard)
@UseInterceptors(PrivateAssetsInterceptor)
export class MeCommunityController {
  constructor(
    private readonly distribution: DistributionService,
    private readonly community: CommunityService,
  ) {}

  @Get("works/:id/publish-preview")
  publishPreview(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Query("versionId") versionId?: string,
  ) {
    return this.distribution.publishPreview(userId, id, versionId);
  }

  @Post("works/:id/publish")
  @HttpCode(HttpStatus.CREATED)
  publish(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.distribution.publish(userId, id, body ?? {}, key);
  }

  @Post("works/:id/withdraw")
  @HttpCode(HttpStatus.OK)
  withdraw(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.distribution.withdraw(userId, id, body ?? {});
  }

  @Get("works/:id/shares")
  listShares(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.distribution.listShares(userId, id);
  }

  @Post("works/:id/shares")
  @HttpCode(HttpStatus.CREATED)
  createShare(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.distribution.createShare(userId, id, body ?? {});
  }

  @Post("shares/:id/rotate")
  @HttpCode(HttpStatus.OK)
  rotateShare(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.distribution.rotateShare(userId, id, body ?? {});
  }

  @Delete("shares/:id")
  revokeShare(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.distribution.revokeShare(userId, id);
  }

  @Delete("shares/:id/entries/:entryKey")
  revokeShareEntry(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Param("entryKey") entryKey: string,
  ) {
    return this.distribution.revokeShareEntry(userId, id, entryKey);
  }

  @Get("works/:id/appeals")
  listAppeals(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.community.listWorkAppeals(userId, id);
  }

  @Post("works/:id/appeals")
  @HttpCode(HttpStatus.CREATED)
  createAppeal(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.community.createAppeal(userId, id, body ?? {});
  }

  @Get("reports")
  myReports(@CurrentUserId() userId: string) {
    return this.community.listMyReports(userId);
  }
}

@Controller("shares")
@UseInterceptors(PrivateAssetsInterceptor)
export class SharesController {
  constructor(private readonly distribution: DistributionService) {}

  @Post("resolve")
  @HttpCode(HttpStatus.OK)
  resolve(@Body() body: unknown) {
    return this.distribution.resolveShare(body ?? {});
  }
}

@Controller("works")
@UseInterceptors(PrivateAssetsInterceptor)
export class PublicWorksController {
  constructor(
    private readonly access: CommunityAccessService,
    private readonly assets: AssetsService,
    private readonly community: CommunityService,
  ) {}

  @Get()
  list(
    @Query("kind") kind?: string,
    @Query("cursor") cursor?: string,
    @Query("limit") limit?: string,
  ) {
    if (kind && kind !== "preset" && kind !== "collection") {
      throw new BadRequestException({
        statusCode: 400,
        message: "INVALID_KIND",
      });
    }
    let parsedLimit = 20;
    if (limit !== undefined && limit !== "") {
      parsedLimit = Number(limit);
      if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > 50
      ) {
        throw new BadRequestException({
          statusCode: 400,
          message: "INVALID_LIMIT",
        });
      }
    }
    return this.access.listPublicWorks({
      kind: kind === "preset" || kind === "collection" ? kind : undefined,
      cursor,
      limit: parsedLimit,
    });
  }

  @Get(":id")
  async get(@Param("id") id: string) {
    const work = await this.access.getPublicWork(id);
    if (!work) {
      throw new NotFoundException({
        statusCode: 404,
        message: "WORK_UNAVAILABLE",
      });
    }
    return work;
  }

  @Post(":id/copies")
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthGuard)
  copy(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.copyPublicWork(userId, id, body ?? {}, key);
  }

  @Post(":id/reports")
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthGuard)
  report(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.community.report(userId, id, body ?? {});
  }
}
