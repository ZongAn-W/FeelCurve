import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: scrollFocusSpec, instructions } = interactiveSpec({
  slug: "scroll-focus",
  component: "ScrollFocus",
  category: "scroll",
  input: "scroll",
  name: { zh: "滚动景深模糊", en: "Scroll Focus" },
  tagline: {
    zh: "滚动时中间的画面变清晰，远处的画面逐渐模糊",
    en: "Scroll to focus the center image while distant images blur",
  },
  description: {
    zh: "适用于相片浏览和海报长廊。模糊半径与离中心的距离成正比，最多为 blur 像素。",
    en: "Use this for photo browsing and poster galleries. Increase blur with distance from center and cap it at blur pixels.",
  },
  tags: ["scroll", "focus", "blur"],
  params: [
    slider("blur", "模糊上限", "Maximum blur", "px", 2, 12, 1, defaults.blur),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1000, 50, defaults.distance),
  ],
  geometry: {
    zh: "模糊半径与离中心的距离成正比，最多为 blur 像素。",
    en: "Increase blur with distance from center and cap it at blur pixels.",
  },
  boundary: {
    zh: "首尾两张图均能到达中心并完全清晰。",
    en: "Bring both end images into sharp focus at the center.",
  },
});
