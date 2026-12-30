import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: cardFanSpec, instructions } = interactiveSpec({
  slug: "card-fan",
  component: "CardFan",
  category: "layout",
  input: "button",
  name: { zh: "扇形扑克牌", en: "Card Fan" },
  tagline: {
    zh: "点按牌堆，五张牌绕底部支点展开或收拢",
    en: "Tap the deck to fan out five cards or close the hand",
  },
  description: {
    zh: "适用于手牌预览和抽卡选择。每张牌的转角等于序号减 2 后乘以 angle。",
    en: "Use this for hand previews and card draws. Rotate each card by its zero-based index minus two, multiplied by angle.",
  },
  tags: ["cards", "rotate", "deck"],
  params: [
    slider("angle", "展开角度", "Fan angle", "°", 6, 18, 2, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "每张牌的转角等于序号减 2 后乘以 angle。",
    en: "Rotate each card by its zero-based index minus two, multiplied by angle.",
  },
  boundary: {
    zh: "保持中间的牌竖直，收起后不改变牌序。",
    en: "Keep the center card upright and preserve the original order.",
  },
});
