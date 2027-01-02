import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: scenePresetsSpec, instructions } = interactiveSpec({
  slug: "scene-presets",
  component: "ScenePresets",
  category: "pointer",
  input: "button",
  name: { zh: "场景联动开关", en: "Scene Presets" },
  tagline: {
    zh: "选择场景联动开关，手动修改后显示自定义",
    en: "Choose a scene to change switches together and edit one to customize",
  },
  description: {
    zh: "切换早晨和夜间，窗外天色、吊灯和风扇一起响应。单独调节设备会切到自定义。",
    en: "Switch between morning and night to change the sky, lamp, and fan. Adjust one device for a custom scene.",
  },
  tags: ["button", "toggle", "scenes"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "早晨同时打开灯和风扇，夜间同时关闭。手动调整时保留窗景，设备开关独立控制光晕和扇叶，滑块移动 travel 像素。离屏或减少动态效果时停止转动。场景与开关之间留白，当前模式用实色标明。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Morning turns both devices on and night turns both off. Keep the sky on manual changes, move each thumb by travel pixels, and control the glow and blades separately. Stop rotation offscreen or with reduced motion. Space the switches away from the scene and give the current mode a solid fill. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "切到夜间后开灯显示自定义，再选夜间关闭灯。",
    en: "Turning on the night light marks a custom scene and selecting night again turns it off.",
  },
});
