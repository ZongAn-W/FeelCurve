import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: decibelMeterSpec, instructions } = interactiveSpec({
  slug: "decibel-meter",
  component: "DecibelMeter",
  category: "pointer",
  input: "range",
  name: { zh: "分贝指针表", en: "Decibel Meter" },
  tagline: {
    zh: "拖动增益，指针摆入红区后亮起峰值灯",
    en: "Slide the gain to swing the needle and light the peak warning",
  },
  description: {
    zh: "适用于增益监视和峰值提示。将负 60 至正 6 分贝线性映射到表盘角度。",
    en: "Use this for gain monitoring and peak warnings. Map minus 60 through plus 6 decibels linearly onto the dial arc.",
  },
  tags: ["button", "meter", "gain"],
  params: [
    slider("arc", "表盘角度", "Dial arc", "°", 90, 150, 10, defaults.arc),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "将负 60 至正 6 分贝线性映射到表盘角度。仪表用中性底板与青绿滑杆，保留刻度和红色警戒区。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Map minus 60 through plus 6 decibels linearly onto the dial arc. Pair a neutral gauge base with a teal slider and preserve the ticks and red warning zone. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "低于 0dB 熄灯，达到 0dB 亮灯。",
    en: "The warning stays off below 0dB and lights at 0dB.",
  },
});
