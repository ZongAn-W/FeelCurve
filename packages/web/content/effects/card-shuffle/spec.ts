import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: cardShuffleSpec, instructions } = interactiveSpec({
  slug: "card-shuffle",
  component: "CardShuffle",
  category: "layout",
  input: "button",
  name: { zh: "卡片洗牌", en: "Card Shuffle" },
  tagline: {
    zh: "点按牌堆，顶牌滑到侧面再插入底部",
    en: "Tap the deck to slide the top card out and tuck it underneath",
  },
  description: {
    zh: "适用于随机推荐和记忆卡复习。顶牌向右移动 travel 像素，在最远处调整层级后回到牌底。",
    en: "Use this for random picks and flashcard reviews. Move the top card right by travel pixels and lower its stacking order at the farthest point.",
  },
  tags: ["deck", "shuffle", "cards"],
  params: [
    slider("travel", "抽出距离", "Slide distance", "px", 60, 108, 6, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "顶牌向右移动 travel 像素，在最远处调整层级后回到牌底。",
    en: "Move the top card right by travel pixels and lower its stacking order at the farthest point.",
  },
  boundary: {
    zh: "每次只换一张，三次后回到初始牌序。",
    en: "Move one card at a time and restore the order after three turns.",
  },
});
