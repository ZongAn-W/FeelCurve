import { Controller, Get, Header } from "@nestjs/common";
import { RecommendationsService } from "./recommendations.service";

@Controller("effects")
export class RecommendationsController {
  constructor(private readonly recommendations: RecommendationsService) {}

  @Get("recommendations")
  @Header("Cache-Control", "no-store")
  get() {
    return this.recommendations.get();
  }
}
