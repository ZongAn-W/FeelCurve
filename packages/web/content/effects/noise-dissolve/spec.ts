import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: noiseDissolveSpec, instructions } = interactiveSpec({
  slug: "noise-dissolve",
  component: "NoiseDissolve",
  category: "pointer",
  input: "button",
  name: { zh: "噪声溶解", en: "Noise Dissolve" },
  tagline: {
    zh: "点按画面，昼夜沿不规则边缘从触点交替展开",
    en: "Tap to switch between day and night along a rippling edge",
  },
  description: {
    zh: "适合对照两种光照或切换场景。噪声改变每个像素切换的时间，中途再次点按可以看见边缘原路退回。",
    en: "Compare lighting or switch scenes. Noise changes when each pixel switches. Tap again during the transition to retrace the same edge.",
  },
  tags: ["image", "noise", "canvas"],
  params: [
    slider("roughness", "边缘起伏", "Edge roughness", "%", 10, 100, 5, defaults.roughness),
    slider("duration", "溶解时长", "Dissolve duration", "ms", 400, 2200, 100, defaults.duration),
  ],
  geometry: {
    zh: "把像素到触点的距离除以最远角的距离得到 d。用固定的三层噪声 n 和权重 r = roughness / 100，按 (d + r × n) / (1 + r) 从小到大替换像素。边缘留一条细亮线。键盘从中心触发。",
    en: "Normalize each pixel’s distance to the tap by the distance to the farthest corner. With distance d, fixed three-scale noise n, and r = roughness / 100, switch pixels in order of (d + r × n) / (1 + r). Light a thin rim along the boundary. Use the center for keyboard input.",
  },
  boundary: {
    zh: "中途再点沿原边缘反向播放。按 Escape 恢复原图，结束后画面没有残留亮边。",
    en: "Tap mid-transition to reverse along the same edge. Escape restores the original scene. No bright rim remains at either endpoint.",
  },
});
