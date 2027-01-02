import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: animatedContoursSpec, instructions } = interactiveSpec({
  slug: "animated-contours",
  component: "AnimatedContours",
  category: "layout",
  input: "playback",
  name: { zh: "流动等高线", en: "Animated Contours" },
  tagline: {
    zh: "多条等高线连续起伏，点按可停住画面",
    en: "Contour lines undulate together and stop on tap",
  },
  description: {
    zh: "适用于地图封面和数据背景。等距采样横坐标，叠加两组正弦波并逐行偏移相位。",
    en: "Use this for map covers and data backdrops. Sample evenly across the width and combine two sine waves with a phase shift per row.",
  },
  tags: ["contour", "lines", "svg"],
  params: [
    slider("height", "起伏高度", "Wave height", "px", 6, 36, 3, defaults.height),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "等距采样横坐标，叠加两组正弦波并逐行偏移相位。等高线连续延伸到画面边缘。舞台外围不另加描边。",
    en: "Sample evenly across the width and combine two sine waves with a phase shift per row. Let the contour lines run to the edge of the image. Leave the stage unframed.",
  },
  boundary: {
    zh: "曲线覆盖整个宽度，周期接缝处位置连续。",
    en: "Span the width and keep the lines continuous across cycles.",
  },
});
