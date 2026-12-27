import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { CopiesController } from "./copies.controller";
import { CopiesService } from "./copies.service";

@Module({
  imports: [AuthModule],
  controllers: [CopiesController],
  providers: [CopiesService],
})
export class CopiesModule {}
