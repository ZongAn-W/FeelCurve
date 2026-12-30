import { NotificationBellDemo } from "@/components/effects/NotificationBellDemo";
import type { EffectModule } from "../types";
import { buildNotificationBellPrompt } from "./prompt";
import { notificationBellSpec } from "./spec";

export const notificationBell: EffectModule = {
  spec: notificationBellSpec,
  buildPrompt: buildNotificationBellPrompt,
  Demo: NotificationBellDemo,
};
