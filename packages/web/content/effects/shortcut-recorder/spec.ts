import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: shortcutRecorderSpec, instructions } = interactiveSpec({
  slug: "shortcut-recorder",
  component: "ShortcutRecorder",
  category: "text",
  input: "field",
  name: { zh: "快捷键录制", en: "Shortcut Recorder" },
  tagline: {
    zh: "聚焦录制框，按下组合键让键帽依次出现",
    en: "Focus the recorder and press a chord to reveal keycaps",
  },
  description: {
    zh: "适用于键位设置和编辑器偏好。只接收修饰键搭配字母，忽略自动重复。",
    en: "Use this for key bindings and editor preferences. Accept a modified letter and ignore key repeats.",
  },
  tags: ["text", "shortcut", "keyboard"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "只接收修饰键搭配字母，忽略自动重复。",
    en: "Accept a modified letter and ignore key repeats.",
  },
  boundary: {
    zh: "单按 Shift 不录入，Escape 撤销本次录制。",
    en: "Shift alone records nothing and Escape cancels recording.",
  },
});
