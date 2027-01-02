import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: starfieldWarpSpec, instructions } = interactiveSpec({
  slug: "starfield-warp",
  component: "StarfieldWarp",
  category: "layout",
  input: "playback",
  name: { zh: "星轨穿梭", en: "Starfield Warp" },
  tagline: {
    zh: "星轨从中心向外加速，点按暂停或继续",
    en: "Star trails accelerate outward until you tap to pause or resume",
  },
  description: {
    zh: "适用于太空场景和启动背景。星点按固定角度分布，半径随周期进度的平方增长。",
    en: "Use this for space scenes and launch screens. Use fixed ray angles and grow the radius with squared cycle progress.",
  },
  tags: ["stars", "background", "speed"],
  params: [
    slider("count", "星点数量", "Star count", "", 24, 96, 8, defaults.count),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "星点按固定角度分布，半径随周期进度的平方增长。星轨直接裁切，保留暂停标记。舞台外围不另加描边。",
    en: "Use fixed ray angles and grow the radius with squared cycle progress. Clip star trails directly and keep the pause indicator. Leave the stage unframed.",
  },
  boundary: {
    zh: "每条星轨单独重置，边缘不出现整屏闪烁。",
    en: "Recycle rays individually to prevent a flash at the edge.",
  },
});
