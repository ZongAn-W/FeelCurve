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
    zh: "用 56 根波形柱和游标显示进度。可见时每 period 毫秒循环一轮。拖动时暂停计时并放大游标附近的波形，松手从新位置继续，取消则恢复。减少动态效果时点按前进 10%。",
    en: "Draw 56 bars and a playhead. Loop every period milliseconds while visible. Freeze the clock and magnify nearby bars while seeking. Resume from the selected position or restore it on cancellation. With reduced motion, advance 10% per press.",
  },
  boundary: {
    zh: "暂停后拖到 50%，进度保持在中点。",
    en: "Seeking to 50% while paused holds the midpoint.",
  },
});
