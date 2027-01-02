import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { isAssetsEnabled } from "./assets.config";

@Injectable()
export class AssetsEnabledGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    if (!isAssetsEnabled()) {
      throw new ForbiddenException("ASSETS_DISABLED");
    }
    return true;
  }
}
