import { Global, Module } from "@nestjs/common";
import { AnalyticsController } from "./analytics.controller";
import { AnalyticsService } from "./analytics.service";
import { GeoService } from "./geo";
import { McpTelemetryController, McpTelemetryService } from "./mcp-telemetry";

@Global()
@Module({
  controllers: [AnalyticsController, McpTelemetryController],
  providers: [AnalyticsService, GeoService, McpTelemetryService],
  exports: [GeoService, AnalyticsService, McpTelemetryService],
})
export class AnalyticsModule {}
