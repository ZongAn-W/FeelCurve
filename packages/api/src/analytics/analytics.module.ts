import { Global, Module } from "@nestjs/common";
import { AnalyticsController } from "./analytics.controller";
import { AnalyticsService } from "./analytics.service";
import { GrowthService } from "./growth.service";
import { GeoService } from "./geo";
import { McpTelemetryController, McpTelemetryService } from "./mcp-telemetry";
import { AuthModule } from "../auth/auth.module";

@Global()
@Module({
  imports: [AuthModule],
  controllers: [AnalyticsController, McpTelemetryController],
  providers: [AnalyticsService, GrowthService, GeoService, McpTelemetryService],
  exports: [GeoService, AnalyticsService, GrowthService, McpTelemetryService],
})
export class AnalyticsModule {}
