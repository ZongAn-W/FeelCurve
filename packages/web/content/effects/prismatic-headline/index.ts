import { PrismaticHeadlineDemo } from "@/components/effects/PrismaticHeadlineDemo";
import type { EffectModule } from "../types";
import { buildPrismaticHeadlinePrompt } from "./prompt";
import { prismaticHeadlineSpec } from "./spec";

export const prismaticHeadline: EffectModule = {
  spec: prismaticHeadlineSpec,
  buildPrompt: buildPrismaticHeadlinePrompt,
  Demo: PrismaticHeadlineDemo,
};
