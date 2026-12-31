import { componentPrompt } from "../shared/component-prompt";
import { prismaticHeadlineSpec, instructions } from "./spec";

export const buildPrismaticHeadlinePrompt = componentPrompt(prismaticHeadlineSpec, instructions);
