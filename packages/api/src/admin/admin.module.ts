import { CatalogService } from "../catalog/catalog.service";
import { CatalogController, PublicCatalogController } from "../catalog/catalog.controller";
import { ReviewsService } from "../catalog/reviews.service";
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AdminController } from "./admin.controller";
import { AdminGuard } from "./admin.guard";
import { AdminService } from "./admin.service";
import { EffectsService } from "./effects.service";
import { UsageService } from "./usage.service";
import { ContentService } from "./content.service";
import { McpService } from "./mcp.service";
import { ExportsService } from "./exports.service";
import { RecommendationsModule } from "../recommendations/recommendations.module";

@Module({
  imports: [AuthModule, RecommendationsModule],
  controllers: [AdminController, CatalogController, PublicCatalogController],
  providers: [CatalogService, ReviewsService, AdminGuard, AdminService, EffectsService, UsageService, ContentService, McpService, ExportsService],
  exports: [AdminService],
})
export class AdminModule {}
