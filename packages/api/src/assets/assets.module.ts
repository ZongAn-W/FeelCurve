import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AssetSpecRegistry } from "./spec-registry.service";
import { AssetsService } from "./assets.service";
import {
  AssetsPublicController,
  MeAssetsController,
} from "./assets.controller";
import { AssetsEnabledGuard } from "./assets.guard";
import { PrivateAssetsInterceptor } from "./private-assets.interceptor";
import { CommunityAccessService } from "../community/community-access.service";

@Module({
  imports: [AuthModule],
  controllers: [AssetsPublicController, MeAssetsController],
  providers: [
    AssetSpecRegistry,
    CommunityAccessService,
    AssetsService,
    AssetsEnabledGuard,
    PrivateAssetsInterceptor,
  ],
  exports: [AssetsService, AssetSpecRegistry, CommunityAccessService],
})
export class AssetsModule {}
