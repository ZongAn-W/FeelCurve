import { componentPrompt } from "../shared/component-prompt";
import { tearOffTicketSpec, instructions } from "./spec";

export const buildTearOffTicketPrompt = componentPrompt(tearOffTicketSpec, instructions);
