import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: capsuleDispenserSpec, instructions } = interactiveSpec({
  slug: "capsule-dispenser",
  component: "CapsuleDispenser",
  category: "pointer",
  input: "button",
  name: { zh: "扭蛋出球", en: "Capsule Dispenser" },
  tagline: {
    zh: "转动手柄，彩球从出口落下",
    en: "Turn the handle to drop a capsule from the chute",
  },
  description: {
    zh: "适用于抽奖反馈和奖励领取。点按转动一圈，每次从三种颜色中轮换一颗球。",
    en: "Use this for prize draws and reward claims. Advance the handle a full turn per tap and cycle through three colors.",
  },
  tags: ["button", "capsule", "prize"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "点按转动一圈，每次从三种颜色中轮换一颗球。",
    en: "Advance the handle a full turn per tap and cycle through three colors.",
  },
  boundary: {
    zh: "点 3 次只掉出 3 颗，第 4 颗回到首色。",
    en: "Three presses dispense three capsules and the fourth repeats the first color.",
  },
});
