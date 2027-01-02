import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: statusBadgesSpec, instructions } = interactiveSpec({
  slug: "status-badges",
  component: "StatusBadges",
  category: "layout",
  input: "button",
  name: { zh: "状态徽标切换", en: "Status Badges" },
  tagline: {
    zh: "切换审核状态，标记沿进度线跳到下一步",
    en: "Choose a review stage to move its marker along the track",
  },
  description: {
    zh: "稿件从草拟到送审再到通过，图标沿轨道移动，颜色和处理建议跟着改变。",
    en: "Follow a submission through three review stages. The icon changes color and suggests the next action at each stop.",
  },
  tags: ["list", "status", "badge"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("lift", "图标跃起", "Icon lift", "px", 0, 16, 2, defaults.lift),
    slider("spread", "光圈扩散", "Halo spread", "px", 0, 20, 2, defaults.spread),
  ],
  geometry: {
    zh: "用底色区分面板、轨道和选中项，标记移动时向外散出柔光。三段轨道共用一个标记。按 size 设置图标大小，移动时抬升 lift 像素，用 spread 调节外圈，按阶段同步颜色、图标和建议。",
    en: "Use distinct fills for the panel, track, and selected tab. Let the marker glow softly as it moves. Move one marker along three stops. Size the icon with size, raise it by lift pixels, and set the halo with spread. Update the color, icon, and next action together.",
  },
  boundary: {
    zh: "连点第 2 项两次仍显示复核建议。",
    en: "Selecting the second badge twice keeps the review advice.",
  },
});
