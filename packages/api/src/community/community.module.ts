import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AssetsModule } from "../assets/assets.module";
import {
  MeCommunityController,
  MeProfileController,
  PublicProfileController,
  PublicWorksController,
  SharesController,
} from "./community.controller";
import { CommunityService } from "./community.service";
import { DistributionService } from "./distribution.service";
import { ProfilesService } from "./profiles.service";

@Module({
  imports: [AuthModule, AssetsModule],
  controllers: [
    MeProfileController,
    PublicProfileController,
    MeCommunityController,
    SharesController,
    PublicWorksController,
  ],
  providers: [ProfilesService, DistributionService, CommunityService],
  exports: [ProfilesService, DistributionService, CommunityService],
})
export class CommunityModule {}
