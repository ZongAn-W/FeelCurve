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
    zh: "点录制后按组合键，或点试按查看键帽落下",
    en: "Record a shortcut or tap Try to see the keys land",
  },
  description: {
    zh: "在编辑器设置里按住修饰键，再按字母。键帽按顺序落下，取消录制仍保留原来的组合。",
    en: "Hold a modifier and press a letter in the shortcut editor. Keys land in order, and canceling keeps the previous shortcut.",
  },
  tags: ["text", "shortcut", "keyboard"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("stagger", "键帽间隔", "Key delay", "ms", 0, 120, 10, defaults.stagger),
    slider("tilt", "键帽倾角", "Key tilt", "°", 0, 24, 2, defaults.tilt),
  ],
  geometry: {
    zh: "用不同底色区分面板、录制区与键帽，录制时点亮录制区。只在录制按钮聚焦且已开始录制时接收修饰键加字母。按按下顺序显示键帽，按 stagger 错开，倾斜 tilt 度并落下 travel 像素。忽略重复，失焦或 Escape 保留旧组合。",
    en: "Use distinct fills for the panel, recording area, and keycaps. Highlight the recording area while listening. Only capture modifiers plus a letter while the focused button is recording. Render keys in press order with stagger delays, tilt degrees of rotation, and travel pixels of drop. Ignore repeats and keep the previous chord on blur or Escape.",
  },
  boundary: {
    zh: "单按 Shift 不录入，Escape 撤销本次录制。",
    en: "Shift alone records nothing and Escape cancels recording.",
  },
});
