import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { CurrentUserId } from "../auth/current-user.decorator";
import { CommunityService } from "../community/community.service";
import { AdminGuard } from "./admin.guard";

const NO_STORE = "private, no-store";

@Controller("admin/community")
@UseGuards(AdminGuard)
export class AdminCommunityController {
  constructor(private readonly community: CommunityService) {}

  @Get("reports")
  @Header("Cache-Control", NO_STORE)
  reports(@Query() query: Record<string, unknown>) {
    return this.community.listReports(query);
  }

  @Post("reports/:id/resolve")
  @HttpCode(HttpStatus.OK)
  @Header("Cache-Control", NO_STORE)
  resolveReport(
    @CurrentUserId() adminId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.community.resolveReport(adminId, id, body ?? {});
  }

  @Post("works/:id/moderate")
  @HttpCode(HttpStatus.OK)
  @Header("Cache-Control", NO_STORE)
  moderate(
    @CurrentUserId() adminId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.community.moderateWork(adminId, id, body ?? {});
  }

  @Get("appeals")
  @Header("Cache-Control", NO_STORE)
  appeals(@Query() query: Record<string, unknown>) {
    return this.community.listAppeals(query);
  }

  @Post("appeals/:id/resolve")
  @HttpCode(HttpStatus.OK)
  @Header("Cache-Control", NO_STORE)
  resolveAppeal(
    @CurrentUserId() adminId: string,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.community.resolveAppeal(adminId, id, body ?? {});
  }

  @Get("logs")
  @Header("Cache-Control", NO_STORE)
  logs(@Query() query: Record<string, unknown>) {
    return this.community.listLogs(query);
  }
}
