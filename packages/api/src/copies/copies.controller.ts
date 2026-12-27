import { Body, Controller, Get, Header, HttpCode, Param, Post, Req } from "@nestjs/common";
import type { Request } from "express";
import { isIP } from "node:net";
import { JwtService } from "@nestjs/jwt";
import { readSessionUserId } from "../auth/session";
import { CopiesService } from "./copies.service";

function clientAddress(request: Request) {
  const peer = request.socket.remoteAddress ?? "unknown";
  // Only local Nginx overwrites X-Real-IP. Direct connections use the socket.
  const address = request.get("x-real-ip");
  if (["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(peer) && address && isIP(address)) {
    return address;
  }
  return peer;
}

@Controller("effects")
export class CopiesController {
  constructor(
    private readonly copies: CopiesService,
    private readonly jwt: JwtService,
  ) {}

  @Get("copies")
  @Header("Cache-Control", "no-store")
  all() {
    return this.copies.all();
  }

  @Get(":slug/copies")
  @Header("Cache-Control", "no-store")
  get(@Param("slug") slug: string) {
    return this.copies.get(slug);
  }

  @Post(":slug/copies")
  @HttpCode(200)
  async record(@Param("slug") slug: string, @Body() body: unknown, @Req() request: Request) {
    const userId = await readSessionUserId(request, this.jwt);
    return this.copies.record(slug, body, clientAddress(request), userId);
  }
}
