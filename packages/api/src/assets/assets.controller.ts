import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard";
import { CurrentUserId } from "../auth/current-user.decorator";
import { isAssetsEnabled } from "./assets.config";
import { communityFeatures } from "../community/community.config";
import { AssetsEnabledGuard } from "./assets.guard";
import { AssetsService } from "./assets.service";
import { PrivateAssetsInterceptor } from "./private-assets.interceptor";

@Controller("assets")
@UseInterceptors(PrivateAssetsInterceptor)
export class AssetsPublicController {
  constructor(private readonly assets: AssetsService) {}

  @Get("config")
  config() {
    return { assets: isAssetsEnabled(), ...communityFeatures() };
  }

  @Get("specs/:slug")
  @UseGuards(AssetsEnabledGuard)
  spec(@Param("slug") slug: string) {
    return this.assets.getSpec(slug);
  }
}

@Controller("me")
@UseGuards(AssetsEnabledGuard, AuthGuard)
@UseInterceptors(PrivateAssetsInterceptor)
export class MeAssetsController {
  constructor(private readonly assets: AssetsService) {}

  @Get("works")
  listWorks(
    @CurrentUserId() userId: string,
    @Query("kind") kind?: string,
    @Query("cursor") cursor?: string,
    @Query("limit") limit?: string,
  ) {
    return this.assets.listWorks(userId, kind, cursor, limit);
  }

  @Get("works/:id")
  getWork(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.assets.getWork(userId, id);
  }

  @Get("works/:id/versions")
  listVersions(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.assets.listVersions(userId, id);
  }

  @Get("works/:id/versions/:versionId")
  getVersion(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Param("versionId") versionId: string,
  ) {
    return this.assets.getVersion(userId, id, versionId);
  }

  @Get("works/:id/notes")
  listNotes(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.assets.listNotes(userId, id);
  }

  @Put("works/:id/notes/:entryKey")
  updateNote(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Param("entryKey") entryKey: string,
    @Body() body: unknown,
  ) {
    return this.assets.updateNote(userId, id, entryKey, body);
  }

  @Delete("works/:id/notes/:entryKey")
  deleteNote(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Param("entryKey") entryKey: string,
  ) {
    return this.assets.deleteNote(userId, id, entryKey);
  }

  @Get("works/:id/impact")
  impact(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.assets.getImpact(userId, id);
  }

  @Delete("works/:id")
  deleteWork(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Query("expectedRevision") expectedRevision?: string,
  ) {
    return this.assets.deleteWork(userId, id, expectedRevision);
  }

  @Get("presets")
  listPresets(
    @CurrentUserId() userId: string,
    @Query("cursor") cursor?: string,
    @Query("limit") limit?: string,
  ) {
    return this.assets.listPresets(userId, cursor, limit);
  }

  @Post("presets")
  @HttpCode(HttpStatus.CREATED)
  createPreset(
    @CurrentUserId() userId: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.createPreset(userId, body, key);
  }

  @Get("presets/:id")
  getPreset(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.assets.getPreset(userId, id);
  }

  @Post("presets/:id/versions")
  @HttpCode(HttpStatus.CREATED)
  updatePreset(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.updatePreset(userId, id, body, key);
  }

  @Post("presets/:id/versions/:versionId/restore")
  @HttpCode(HttpStatus.CREATED)
  restorePreset(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Param("versionId") versionId: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.restorePresetVersion(
      userId,
      id,
      versionId,
      body,
      key,
    );
  }

  @Post("presets/:id/copies")
  @HttpCode(HttpStatus.CREATED)
  copyPreset(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.copyPreset(userId, id, body, key);
  }

  @Get("presets/:id/impact")
  presetImpact(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.assets.getImpact(userId, id);
  }

  @Delete("presets/:id")
  deletePreset(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Query("expectedRevision") expectedRevision?: string,
  ) {
    return this.assets.deleteWork(userId, id, expectedRevision, "preset");
  }

  @Get("collections")
  listCollections(
    @CurrentUserId() userId: string,
    @Query("cursor") cursor?: string,
    @Query("limit") limit?: string,
  ) {
    return this.assets.listCollections(userId, cursor, limit);
  }

  @Post("collections")
  @HttpCode(HttpStatus.CREATED)
  createCollection(
    @CurrentUserId() userId: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.createCollection(userId, body, key);
  }

  @Get("collections/:id")
  getCollection(@CurrentUserId() userId: string, @Param("id") id: string) {
    return this.assets.getCollection(userId, id);
  }

  @Post("collections/:id/versions")
  @HttpCode(HttpStatus.CREATED)
  updateCollection(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.updateCollection(userId, id, body, key);
  }

  @Post("collections/:id/entries")
  @HttpCode(HttpStatus.CREATED)
  addCollectionEntry(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key?: string,
  ) {
    return this.assets.addCollectionEntry(userId, id, body, key);
  }

  @Delete("collections/:id")
  deleteCollection(
    @CurrentUserId() userId: string,
    @Param("id") id: string,
    @Query("expectedRevision") expectedRevision?: string,
  ) {
    return this.assets.deleteWork(userId, id, expectedRevision, "collection");
  }
}
