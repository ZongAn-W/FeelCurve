import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: infiniteMarqueeSpec, instructions } = interactiveSpec({
  slug: "infinite-marquee",
  component: "InfiniteMarquee",
  category: "text",
  input: "playback",
  name: { zh: "无限文字跑马灯", en: "Infinite Marquee" },
  tagline: {
    zh: "文字循环向左移动，点按暂停或继续",
    en: "Text moves left in a loop, and a tap pauses or resumes it",
  },
  description: {
    zh: "适用于活动公告和品牌轮播。复制两组等宽文字，每轮移动一组的宽度，悬停时降到四分之一速度。",
    en: "Use this for event announcements and brand showcases. Repeat two equal runs and move one run per cycle at quarter speed on hover.",
  },
  tags: ["ticker", "loop", "banner"],
  params: [
    slider("gap", "词间距", "Word gap", "px", 12, 48, 6, defaults.gap),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "复制两组等宽文字，每轮移动一组的宽度，悬停时降到四分之一速度。中性底板直接裁切滚动文字，保留词间符号。舞台外围不另加描边。",
    en: "Repeat two equal runs and move one run per cycle at quarter speed on hover. Clip the moving words on a neutral strip and keep the separators. Leave the stage unframed.",
  },
  boundary: {
    zh: "只向读屏软件提供一组文字，暂停后保留当前位置。",
    en: "Expose one copy to screen readers and hold the offset when paused.",
  },
});
