import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { readVerifiedSession } from "../auth/session";
import type { Request, Response } from "express";

/** Admin authorization is re-checked against the database on every request. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request & { userId?: string }>();
    // Also covers 401/403 responses thrown before a controller handler runs.
    http.getResponse<Response>().setHeader("Cache-Control", "private, no-store");
    const session = await readVerifiedSession(request, this.jwt, this.prisma);
    if (!session) {
      // A stale or revoked session is treated as unauthenticated rather than as a valid login.
      throw new UnauthorizedException("UNAUTHENTICATED");
    }
    if (!session.user.isAdmin) throw new ForbiddenException("ADMIN_REQUIRED");
    request.userId = session.userId;
    return true;
  }
}
