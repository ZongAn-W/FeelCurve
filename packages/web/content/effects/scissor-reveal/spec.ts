import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: scissorRevealSpec, instructions } = interactiveSpec({
  slug: "scissor-reveal",
  component: "ScissorReveal",
  category: "pointer",
  input: "drag",
  name: { zh: "剪纸揭幕", en: "Scissor Reveal" },
  tagline: {
    zh: "向右拖动剪刀，剪开纸封露出花束",
    en: "Drag the scissors to the right to uncover a bouquet",
  },
  description: {
    zh: "用于电子贺卡和礼物揭晓。纸缝从左侧跟着剪刀打开，松手时根据剪过的距离决定是否继续。",
    en: "Open a digital greeting card or reveal a gift. The slit follows the scissors from the left. The cut length at release determines whether the paper opens.",
  },
  tags: ["scissors", "paper", "reveal"],
  params: [
    slider("threshold", "剪开门槛", "Cut threshold", "%", 40, 90, 5, defaults.threshold),
    slider("duration", "揭幕时长", "Reveal duration", "ms", 600, 2000, 100, defaults.duration),
  ],
  geometry: {
    zh: "横向行程为容器宽度的 78%，进度限制在 0 到 100%。两片刀刃反向开合，按进度裁出上下纸片之间的缝。达到 threshold 后松手，用 duration 的前 72% 剪完，剩下 28% 移开纸片。点按、回车或空格可播放，揭开后再次激活复原。",
    en: "Use 78% of the container width as the drag range and clamp progress to 0–100%. Rotate the blades in opposite directions and clip a slit between the paper halves. Release at threshold or above to finish cutting over 72% of duration and move the halves away over the last 28%. Tap, Enter, or Space plays the cut. Activate again to reset.",
  },
  boundary: {
    zh: "拖回门槛内再松手时纸封合拢。按 Escape 或失焦时取消进行中的剪切，拖动后不会重复触发点击。",
    en: "Release below the threshold to reseal. Escape or blur cancels a cut in progress. Suppress the click after dragging.",
  },
});
