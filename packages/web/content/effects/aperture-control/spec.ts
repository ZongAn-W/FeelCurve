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
    zh: "拨动镜头刻度或拖动滑杆，观察八片叶片如何改变进光孔径。",
    en: "Turn the lens dial or drag the slider to see eight blades change the size of the opening.",
  },
  tags: ["button", "camera", "iris"],
  params: [
    slider("angle", "旋转角度", "Rotation", "°", 10, 50, 5, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "把 f/2 到 f/8 的七个刻度等分在 −120° 到 120° 的弧上。指针相对圆心的角度决定刻度，滑杆与读数同步。八片叶片共用正八边形开口，半径从内盘直径的 34% 缩到 11%，整组旋转 angle 度。",
    en: "Place seven stops from f/2 to f/8 on a −120° to 120° arc. Map pointer angle to the closest stop and sync the slider and readout. Eight blades form an octagon whose radius shrinks from 34% to 11% of the inner dial diameter. Rotate the assembly by angle degrees.",
  },
  boundary: { zh: "从 f/2 调到 f/8 时中心孔径变小。", en: "The opening narrows from f/2 to f/8." },
});
