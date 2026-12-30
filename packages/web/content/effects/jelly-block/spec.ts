import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: jellyBlockSpec, instructions } = interactiveSpec({
  slug: "jelly-block",
  component: "JellyBlock",
  category: "layout",
  input: "button",
  name: { zh: "弹性果冻方块", en: "Jelly Block" },
  tagline: {
    zh: "点按方块，横向撑开后回弹到原来的形状",
    en: "Tap the block to squash it sideways and watch it spring back",
  },
  description: {
    zh: "适用于触感玩具和点击奖励。纵向缩放到 1 减 squash 百分比，横向同步拉宽。",
    en: "Use this for tactile toys and tap rewards. Reduce vertical scale by the squash percentage while expanding horizontally.",
  },
  tags: ["squash", "bounce", "spring"],
  params: [
    slider("squash", "压缩幅度", "Compression", "%", 10, 40, 5, defaults.squash),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "纵向缩放到 1 减 squash 百分比，横向同步拉宽。",
    en: "Reduce vertical scale by the squash percentage while expanding horizontally.",
  },
  boundary: {
    zh: "连续触发时重播一次，静止时两轴缩放均为 1。",
    en: "Restart on each tap and settle at unit scale on both axes.",
  },
});
