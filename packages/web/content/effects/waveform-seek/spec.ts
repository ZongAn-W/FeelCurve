import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: waveformSeekSpec, instructions } = interactiveSpec({
  slug: "waveform-seek",
  component: "WaveformSeek",
  category: "pointer",
  input: "playback",
  name: { zh: "波形定位播放", en: "Waveform Seek" },
  tagline: {
    zh: "点播放让波形逐段亮起，拖动可跳转",
    en: "Play to light the waveform in sequence or drag to seek",
  },
  description: {
    zh: "适用于音频预览和播客定位。用可见播放时间驱动模拟进度，拖动修改播放起点。",
    en: "Use this for audio previews and podcast seeking. Drive simulated progress from visible playback time and seek by changing the offset.",
  },
  tags: ["button", "audio", "waveform"],
  params: [
    slider("height", "柱高上限", "Maximum height", "px", 42, 80, 2, defaults.height),
    slider("period", "循环时长", "Cycle duration", "ms", 1200, 9600, 200, defaults.period),
  ],
  geometry: {
    zh: "用可见播放时间驱动模拟进度，拖动修改播放起点。",
    en: "Drive simulated progress from visible playback time and seek by changing the offset.",
  },
  boundary: {
    zh: "暂停后拖到 50%，进度保持在中点。",
    en: "Seeking to 50% while paused holds the midpoint.",
  },
});
