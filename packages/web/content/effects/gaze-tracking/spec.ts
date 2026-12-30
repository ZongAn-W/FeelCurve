import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: gazeTrackingSpec, instructions } = interactiveSpec({
  slug: "gaze-tracking",
  component: "GazeTracking",
  category: "layout",
  input: "button",
  name: { zh: "目光追踪", en: "Gaze Tracking" },
  tagline: {
    zh: "移动指针，两只眼睛跟随目标，移出后回正",
    en: "Move the pointer to direct both eyes and leave to recenter",
  },
  description: {
    zh: "适用于互动插画和引导角色。按各眼中心计算方向，将瞳孔偏移限制在半径内。",
    en: "Use this for interactive illustrations and guide characters. Compute direction from each eye center and cap pupil travel at the radius.",
  },
  tags: ["layout", "eyes", "pointer"],
  params: [
    slider("reach", "追踪半径", "Tracking radius", "px", 4, 16, 2, defaults.reach),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按各眼中心计算方向，将瞳孔偏移限制在半径内。",
    en: "Compute direction from each eye center and cap pupil travel at the radius.",
  },
  boundary: { zh: "移出后两个瞳孔偏移都回到 0。", en: "Both offsets return to zero on exit." },
});
