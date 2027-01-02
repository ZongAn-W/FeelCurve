import { componentPrompt } from "../shared/component-prompt";
import { trendInspectorSpec } from "./spec";
export const buildTrendInspectorPrompt = componentPrompt(trendInspectorSpec, {
  geometry: {
    zh: "在 240×112 的 SVG 中给两侧各留 12 单位。把横坐标映射到 0–6 后四舍五入，圆点半径取 radius，竖线与圆点同移。加重读数，保留辅助网格与查数线。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Inset a 240×112 SVG by 12 units per side. Map x to 0–6 and round to the nearest sample. Move a vertical guide with the radius-sized dot. Emphasize the reading and preserve the grid and inspection line. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "左右键按天移动，Home 和 End 跳到首尾，读出日期和数值。",
      en: "Use arrows for daily steps and Home or End for the limits. Announce the day and value.",
    },
    {
      zh: "越界停在首尾，松手选中，Escape 恢复按下前的日期。",
      en: "Clamp at both ends. Release to select or press Escape to restore the previous day.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "横轴假设每天一条数据，缺失日期要先补齐。",
    en: "The scale assumes one sample per day. Account for missing dates first.",
  },
});
