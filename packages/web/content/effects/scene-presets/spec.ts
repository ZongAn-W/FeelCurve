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
    zh: "适用于房间照明和设备联动。整组替换灯和风扇状态，单独修改时清除场景索引。",
    en: "Use this for room lighting and device groups. Replace light and fan settings together and clear the preset index on a manual edit.",
  },
  tags: ["button", "toggle", "scenes"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "整组替换灯和风扇状态，单独修改时清除场景索引。",
    en: "Replace light and fan settings together and clear the preset index on a manual edit.",
  },
  boundary: {
    zh: "切到夜间后开灯显示自定义，再选夜间关闭灯。",
    en: "Turning on the night light marks a custom scene and selecting night again turns it off.",
  },
});
