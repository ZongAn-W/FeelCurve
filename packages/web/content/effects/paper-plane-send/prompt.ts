import { componentPrompt } from "../shared/component-prompt";
import { paperPlaneSendSpec, instructions } from "./spec";

export const buildPaperPlaneSendPrompt = componentPrompt(paperPlaneSendSpec, instructions);
