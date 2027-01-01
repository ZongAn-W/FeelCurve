import { Body, Controller, Delete, Get, Header, Param, Post, Put, Query, Res, UseGuards } from "@nestjs/common";
import { assertKnownQuery } from "./range";
import type { Response } from "express";
import { AdminGuard } from "./admin.guard";
import { AdminService } from "./admin.service";
import { EffectsService } from "./effects.service";
import { UsageService } from "./usage.service";
import { ContentService } from "./content.service";
import { McpService } from "./mcp.service";
import { ExportsService } from "./exports.service";
import { csvResponseHeaders } from "./csv";
import { GrowthService } from "../analytics/growth.service";
import { RecommendationsService } from "../recommendations/recommendations.service";

const NO_STORE = "private, no-store";

@Controller("admin")
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly effects: EffectsService,
    private readonly usage: UsageService,
    private readonly content: ContentService,
    private readonly mcp: McpService,
    private readonly exports: ExportsService,
    private readonly growth: GrowthService,
    private readonly recommendations: RecommendationsService,
  ) {}

  @Get("overview")
  @Header("Cache-Control", NO_STORE)
  overview(@Query() query: Record<string, unknown>) {
    return this.admin.overview(query);
  }

  @Get("trends")
  @Header("Cache-Control", NO_STORE)
  trends(@Query() query: Record<string, unknown>) {
    return this.admin.trends(query);
  }

  @Get("effects")
  @Header("Cache-Control", NO_STORE)
  effectsList(@Query() query: Record<string, unknown>) {
    return this.effects.list(query);
  }

  @Get("stacks")
  @Header("Cache-Control", NO_STORE)
  stacks(@Query() query: Record<string, unknown>) {
    return this.admin.stacks(query);
  }

  @Get("effects/:slug")
  @Header("Cache-Control", NO_STORE)
  effectDetail(@Param("slug") slug: string, @Query() query: Record<string, unknown>) {
    return this.effects.detail(slug, query);
  }

  @Get("usage")
  @Header("Cache-Control", NO_STORE)
  usageList(@Query() query: Record<string, unknown>) {
    return this.usage.list(query);
  }

  @Get("pages")
  @Header("Cache-Control", NO_STORE)
  pagesList(@Query() query: Record<string, unknown>) {
    return this.content.pages(query);
  }

  @Get("pages/detail")
  @Header("Cache-Control", NO_STORE)
  pageDetail(@Query() query: Record<string, unknown>) {
    return this.content.pageDetail(query);
  }

  @Get("regions")
  @Header("Cache-Control", NO_STORE)
  regions(@Query() query: Record<string, unknown>) {
    return this.content.regions(query);
  }

  @Get("mcp")
  @Header("Cache-Control", NO_STORE)
  mcpReport(@Query() query: Record<string, unknown>) {
    return this.mcp.report(query);
  }

  @Get("mcp/calls")
  @Header("Cache-Control", NO_STORE)
  mcpCalls(@Query() query: Record<string, unknown>) {
    return this.mcp.calls(query);
  }

  @Get("users/summary")
  @Header("Cache-Control", NO_STORE)
  usersSummary(@Query() query: Record<string, unknown>) {
    return this.admin.usersSummary(query);
  }

  @Get("realtime")
  @Header("Cache-Control", NO_STORE)
  realtime(@Query() query: Record<string, unknown>) {
    assertKnownQuery(query, []);
    return this.admin.realtime();
  }

  @Get("system")
  @Header("Cache-Control", NO_STORE)
  system(@Query() query: Record<string, unknown>) {
    assertKnownQuery(query, []);
    return this.admin.system();
  }

  @Get("growth")
  @Header("Cache-Control", NO_STORE)
  growthReport(@Query() query: Record<string, unknown>) {
    return this.growth.report(query);
  }

  @Post("growth/rollup")
  @Header("Cache-Control", NO_STORE)
  growthRollup(@Query() query: Record<string, unknown>) {
    return this.growth.rebuild(query);
  }

  @Get("recommendations")
  @Header("Cache-Control", NO_STORE)
  recommendationOrder() {
    return this.recommendations.get();
  }

  @Put("recommendations")
  @Header("Cache-Control", NO_STORE)
  saveRecommendationOrder(@Body() body: unknown) {
    return this.recommendations.save(body);
  }

  @Delete("recommendations")
  @Header("Cache-Control", NO_STORE)
  resetRecommendationOrder() {
    return this.recommendations.reset();
  }

  private async sendCsv(res: Response, result: { csv: string; filename: string; truncated: boolean; count: number; total: number }) {
    const headers = csvResponseHeaders(result.filename);
    for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
    res.setHeader("X-Export-Count", String(result.count));
    res.setHeader("X-Export-Total", String(result.total));
    res.setHeader("X-Export-Truncated", result.truncated ? "true" : "false");
    res.status(200).send(result.csv);
  }

  @Get("export/usage")
  async exportUsage(@Query() query: Record<string, unknown>, @Res() res: Response) {
    await this.sendCsv(res, await this.exports.usageCsv(query));
  }

  @Get("export/effects")
  async exportEffects(@Query() query: Record<string, unknown>, @Res() res: Response) {
    await this.sendCsv(res, await this.exports.effectsCsv(query));
  }

  @Get("export/pages")
  async exportPages(@Query() query: Record<string, unknown>, @Res() res: Response) {
    await this.sendCsv(res, await this.exports.pagesCsv(query));
  }

  @Get("export/regions")
  async exportRegions(@Query() query: Record<string, unknown>, @Res() res: Response) {
    await this.sendCsv(res, await this.exports.regionsCsv(query));
  }

  @Get("export/mcp")
  async exportMcp(@Query() query: Record<string, unknown>, @Res() res: Response) {
    await this.sendCsv(res, await this.exports.mcpCsv(query));
  }

  @Get("export/stacks")
  async exportStacks(@Query() query: Record<string, unknown>, @Res() res: Response) {
    await this.sendCsv(res, await this.exports.stacksCsv(query));
  }

  @Get("export/overview")
  async exportOverview(@Query() query: Record<string, unknown>, @Res() res: Response) {
    await this.sendCsv(res, await this.exports.overviewCsv(query));
  }
}
