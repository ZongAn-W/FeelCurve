import { MonthPickerDemo } from "@/components/effects/MonthPickerDemo";
import type { EffectModule } from "../types";
import { buildMonthPickerPrompt } from "./prompt";
import { monthPickerSpec } from "./spec";

export const monthPicker: EffectModule = {
  spec: monthPickerSpec,
  buildPrompt: buildMonthPickerPrompt,
  Demo: MonthPickerDemo,
};
