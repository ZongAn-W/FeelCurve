import { TearOffTicketDemo } from "@/components/effects/TearOffTicketDemo";
import type { EffectModule } from "../types";
import { buildTearOffTicketPrompt } from "./prompt";
import { tearOffTicketSpec } from "./spec";

export const tearOffTicket: EffectModule = {
  spec: tearOffTicketSpec,
  buildPrompt: buildTearOffTicketPrompt,
  Demo: TearOffTicketDemo,
};
