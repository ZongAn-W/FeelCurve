import { componentPrompt } from "../shared/component-prompt";
import { notificationBellSpec, instructions } from "./spec";

export const buildNotificationBellPrompt = componentPrompt(notificationBellSpec, instructions);
