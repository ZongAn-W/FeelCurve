import { componentPrompt } from "../shared/component-prompt";
import { particleTextSpec } from "./spec";

export const buildParticleTextPrompt = componentPrompt(particleTextSpec, {
  geometry: {
    zh: "画布约 320×180px，示例词居中，粒子半径 2.2px，目标点来自文字像素采样，散开距离限制为 scatter 像素。粒子文字沿深色画布直接裁切，保留散开范围。舞台外围不另加描边。",
    en: "Use a 320×180px canvas with a centered sample word, 2.2px particles, targets sampled from text pixels, and burst offsets capped at scatter pixels. Clip particles at the edge of the dark canvas without changing their travel. Leave the stage unframed.",
  },
  behavior: [
    {
      zh: "聚合过程中再次点按会从当前坐标重新散开，不复制粒子或叠加目标点。",
      en: "Tapping during a gather scatters from current positions without duplicating particles or targets.",
    },
    {
      zh: "舞台旁保留可读的原文，画布不进入 Tab 顺序，键盘不会丢失标题内容。",
      en: "Keep the source word readable outside the canvas and out of the tab order so keyboard users keep the title text.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不在每次重绘时重新采样文字，也不让画布重复朗读内容。示例使用固定拉丁词，中文或更长文案需要调整字号与粒子数。",
    en: "Do not resample the word on each frame or let the canvas duplicate the accessible text. The demo uses a fixed Latin word. Chinese or longer copy needs a different font size and particle count.",
  },
});
