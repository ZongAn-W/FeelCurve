import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: balloonComboSpec, instructions } = interactiveSpec({
  slug: "balloon-combo",
  component: "BalloonCombo",
  category: "layout",
  input: "button",
  name: { zh: "气球连击", en: "Balloon Combo" },
  tagline: {
    zh: "连点充气，第 3 下气球爆开彩带",
    en: "Inflate with each tap and burst into ribbons on the third",
  },
  description: {
    zh: "适用于签到奖励和连击挑战。按次数放大气球，第三次沿径向散开彩带。",
    en: "Use this for check-in rewards and tap challenges. Grow the balloon per tap and send ribbons outward on tap three.",
  },
  tags: ["reaction", "balloon", "combo"],
  params: [
    slider("spread", "散开半径", "Burst radius", "px", 36, 64, 4, defaults.spread),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按次数放大气球，第三次沿径向散开彩带。",
    en: "Grow the balloon per tap and send ribbons outward on tap three.",
  },
  boundary: { zh: "第 4 次重新从 1 开始。", en: "The fourth tap starts again at one." },
});
