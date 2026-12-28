import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthenticatedRequest } from "./auth.types";
import { readVerifiedSession } from "./session";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const session = await readVerifiedSession(request, this.jwt, this.prisma);
    if (!session) throw new UnauthorizedException("UNAUTHENTICATED");
    request.userId = session.userId;
    return true;
  }
}
