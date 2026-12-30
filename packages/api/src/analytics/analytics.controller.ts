import { BadRequestException, Body, Controller, HttpCode, Post, Req } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import { isIP } from "node:net";
import { AnalyticsService } from "./analytics.service";
import { GrowthService } from "./growth.service";
import { readSessionUserId } from "../auth/session";

export function clientAddress(request: Request): string {
  const peer = request.socket.remoteAddress ?? "unknown";
  // Only the local Nginx proxy may supply X-Real-IP; it overwrites the header.
  const forwarded = request.get("x-real-ip");
  if (["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(peer) && forwarded && isIP(forwarded)) return forwarded;
  return peer;
}

@Controller("analytics")
export class AnalyticsController {
  constructor(
    private readonly analytics: AnalyticsService,
    private readonly growth: GrowthService,
    private readonly jwt: JwtService,
  ) {}

  private async context(request: Request) {
    return {
      address: clientAddress(request),
      userId: await readSessionUserId(request, this.jwt),
      userAgent: request.get("user-agent") ?? undefined,
      acceptLanguage: request.get("accept-language") ?? undefined,
    };
  }

  @Post("pageview")
  @HttpCode(202)
  async pageview(@Body() body: unknown, @Req() request: Request) {
    if (Number(request.get("content-length") ?? "0") > 2048) throw new BadRequestException("INVALID_ANALYTICS_EVENT");
    return this.analytics.recordPageview(body, await this.context(request));
  }

  @Post("heartbeat")
  @HttpCode(202)
  async heartbeat(@Body() body: unknown, @Req() request: Request) {
    if (Number(request.get("content-length") ?? "0") > 1024) throw new BadRequestException("INVALID_ANALYTICS_HEARTBEAT");
    return this.analytics.heartbeat(body, await this.context(request));
  }

  @Post("events")
  @HttpCode(202)
  async events(@Body() body: unknown, @Req() request: Request) {
    if (Number(request.get("content-length") ?? "0") > 2048) throw new BadRequestException("INVALID_GROWTH_EVENT");
    const context = await this.context(request);
    return this.growth.recordGrowthEvent(body, context);
  }
}
