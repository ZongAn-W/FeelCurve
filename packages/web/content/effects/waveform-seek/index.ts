import { WaveformSeekDemo } from "@/components/effects/WaveformSeekDemo";
import type { EffectModule } from "../types";
import { buildWaveformSeekPrompt } from "./prompt";
import { waveformSeekSpec } from "./spec";

export const waveformSeek: EffectModule = {
  spec: waveformSeekSpec,
  buildPrompt: buildWaveformSeekPrompt,
  Demo: WaveformSeekDemo,
};
