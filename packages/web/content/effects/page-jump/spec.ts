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
    zh: "输入页码并确认，页标滑到新位置",
    en: "Enter a page number to slide the marker into place",
  },
  description: {
    zh: "适用于长列表翻页和文档跳转。取整后限制在 1 至 12 页，按页码计算位置。",
    en: "Use this for list pagination and document navigation. Clamp whole pages to 1 through 12 and position the marker by page.",
  },
  tags: ["text", "pagination", "jump"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "取整后限制在 1 至 12 页，按页码计算位置。",
    en: "Clamp whole pages to 1 through 12 and position the marker by page.",
  },
  boundary: {
    zh: "输入 15 停在 12，输入 0 回到 1。",
    en: "Entering 15 stops at 12 and entering 0 returns to 1.",
  },
});
