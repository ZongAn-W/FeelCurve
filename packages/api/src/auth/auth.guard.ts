import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { AuthenticatedRequest } from "./auth.types";
import { readSessionUserId } from "./session";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = await readSessionUserId(request, this.jwt);
    if (!userId) throw new UnauthorizedException("UNAUTHENTICATED");
    request.userId = userId;
    return true;
  }
}
