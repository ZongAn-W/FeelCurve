import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: pageJumpSpec, instructions } = interactiveSpec({
  slug: "page-jump",
  component: "PageJump",
  category: "text",
  input: "field",
  name: { zh: "快速跳页", en: "Page Jump" },
  tagline: {
    zh: "点刻度或输入页码，缩略图按翻页方向滑入",
    en: "Select a tick or enter a page to slide in the matching thumbnail",
  },
  description: {
    zh: "输入页码、点刻度或逐页浏览。页标落在对应刻度上，缩略图随前进和后退改变入场方向。",
    en: "Enter a page, tap a tick, or browse one page at a time. The marker follows the page, and the thumbnail turns in the direction of travel.",
  },
  tags: ["text", "pagination", "jump"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("travel", "翻页行程", "Page travel", "px", 8, 64, 4, defaults.travel),
    slider("tilt", "翻页角度", "Turn angle", "°", 0, 40, 2, defaults.tilt),
  ],
  geometry: {
    zh: "用底色区分翻页键、页码输入区和面板，保留刻度。页码取整后限制在 1 至 12，用 size 设置页标大小，落在对应刻度中心。根据新旧页码决定方向，缩略图从 travel 像素外带着 tilt 度转入。",
    en: "Give the arrow keys, page field, and panel distinct fills. Keep the tick marks visible. Truncate and clamp the page to 1–12. Center the size marker on its tick. Use page direction to slide the thumbnail by travel pixels and rotate it by tilt degrees.",
  },
  boundary: {
    zh: "输入 15 停在 12，输入 0 回到 1。",
    en: "Entering 15 stops at 12 and entering 0 returns to 1.",
  },
});
