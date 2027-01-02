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
    zh: "比较三组环境读数。切换样本后，虚线保留上一次的轮廓，便于看出四项变化。",
    en: "Compare three sets of room readings. A dashed outline keeps the previous profile visible as all four axes change.",
  },
  tags: ["data", "chart", "radar"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按采光、湿度、静谧、通风的百分比分别计算上右下左的半径。顶点、填色轮廓与读数条同速变化。用虚线和短刻度标记上一组数值。为图例与读数留出间距，保留雷达网格。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Map light, humidity, quiet, and airflow to the top, right, bottom, and left radii. Animate vertices, the filled profile, and bars in sync. Keep a dashed outline and ticks for the last sample. Space out legend readings and preserve the radar grid. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "第 2 组顶部从 80% 缩至 40%。",
    en: "The second profile reduces the top radius from 80% to 40%.",
  },
});
