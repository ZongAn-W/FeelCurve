import { DateRangePickerDemo } from "@/components/effects/DateRangePickerDemo";
import type { EffectModule } from "../types";
import { buildDateRangePickerPrompt } from "./prompt";
import { dateRangePickerSpec } from "./spec";

export const dateRangePicker: EffectModule = {
  spec: dateRangePickerSpec,
  buildPrompt: buildDateRangePickerPrompt,
  Demo: DateRangePickerDemo,
};
