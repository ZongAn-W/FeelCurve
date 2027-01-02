import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: particleVortexSpec, instructions } = interactiveSpec({
  slug: "particle-vortex",
  component: "ParticleVortex",
  category: "pointer",
  input: "playback",
  name: { zh: "交互粒子漩涡", en: "Particle Vortex" },
  tagline: {
    zh: "移动指针改变漩涡中心，点按暂停旋转",
    en: "Move the pointer to steer the vortex and tap to pause rotation",
  },
  description: {
    zh: "适用于星系演示和交互背景。粒子分成三条旋臂，半径越大相位越滞后。",
    en: "Use this for galaxy models and interactive backdrops. Arrange particles in three spiral arms with more phase lag at larger radii.",
  },
  tags: ["vortex", "particles", "pointer"],
  params: [
    slider("count", "粒子数量", "Particle count", "", 40, 160, 10, defaults.count),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "粒子分成三条旋臂，半径越大相位越滞后。粒子轨迹延伸到裁切区，保留播放控制。舞台外围不另加描边。",
    en: "Arrange particles in three spiral arms with more phase lag at larger radii. Extend particle trails to the clip edge and retain playback control. Leave the stage unframed.",
  },
  boundary: {
    zh: "指针离开时中心复位，粒子数量保持固定。",
    en: "Recenter on pointer exit and keep the particle count fixed.",
  },
});
