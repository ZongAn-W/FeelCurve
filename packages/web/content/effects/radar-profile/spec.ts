import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: radarProfileSpec, instructions } = interactiveSpec({
  slug: "radar-profile",
  component: "RadarProfile",
  category: "layout",
  input: "button",
  name: { zh: "四维雷达图", en: "Radar Profile" },
  tagline: {
    zh: "切换样本，四个顶点沿各自的轴移动",
    en: "Change samples to move four vertices along their axes",
  },
  description: {
    zh: "适用于能力对比和环境测量。按四项百分比分别计算上右下左的半径。",
    en: "Use this for skill profiles and room measurements. Scale the top, right, bottom, and left radii by four percentages.",
  },
  tags: ["data", "chart", "radar"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按四项百分比分别计算上右下左的半径。",
    en: "Scale the top, right, bottom, and left radii by four percentages.",
  },
  boundary: {
    zh: "第 2 组顶部从 80% 缩至 40%。",
    en: "The second profile reduces the top radius from 80% to 40%.",
  },
});
