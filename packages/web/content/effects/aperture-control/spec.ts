import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: apertureControlSpec, instructions } = interactiveSpec({
  slug: "aperture-control",
  component: "ApertureControl",
  category: "pointer",
  input: "range",
  name: { zh: "镜头光圈", en: "Lens Aperture" },
  tagline: {
    zh: "拖动光圈刻度，叶片转动并改变进光孔径",
    en: "Slide the aperture scale to rotate blades and resize the opening",
  },
  description: {
    zh: "适用于相机参数和曝光模拟。八片叶片等角排列，光圈值增大时缩小中心孔。",
    en: "Use this for camera settings and exposure previews. Space eight blades evenly and narrow the opening as the f-number rises.",
  },
  tags: ["button", "camera", "iris"],
  params: [
    slider("angle", "旋转角度", "Rotation", "°", 10, 50, 5, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "八片叶片等角排列，光圈值增大时缩小中心孔。",
    en: "Space eight blades evenly and narrow the opening as the f-number rises.",
  },
  boundary: { zh: "从 f/2 调到 f/8 时中心孔径变小。", en: "The opening narrows from f/2 to f/8." },
});
