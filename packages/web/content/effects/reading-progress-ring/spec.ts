import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: readingProgressRingSpec, instructions } = interactiveSpec({
  slug: "reading-progress-ring",
  component: "ReadingProgressRing",
  category: "scroll",
  input: "scroll",
  name: { zh: "滚动进度环", en: "Reading Progress Ring" },
  tagline: {
    zh: "滚动时圆环逐渐闭合，中心显示阅读百分比",
    en: "Scroll to fill a ring around the reading percentage",
  },
  description: {
    zh: "适用于阅读位置和教程进度。从正上方顺时针绘制，圆周长乘以剩余比例得到描边偏移。",
    en: "Use this for reading positions and tutorial progress. Draw clockwise from noon and multiply circumference by the remaining fraction for the dash offset.",
  },
  tags: ["scroll", "progress", "circle"],
  params: [
    slider("width", "环形线宽", "Ring width", "px", 2, 10, 1, defaults.width),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1000, 50, defaults.distance),
  ],
  geometry: {
    zh: "从正上方顺时针绘制，圆周长乘以剩余比例得到描边偏移。",
    en: "Draw clockwise from noon and multiply circumference by the remaining fraction for the dash offset.",
  },
  boundary: {
    zh: "顶部显示 0%，底部显示 100%，回滚时同步递减。",
    en: "Show 0% at the top and 100% at the bottom and decrease on reverse.",
  },
});
