import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: revisionDiffSpec, instructions } = interactiveSpec({
  slug: "revision-diff",
  component: "RevisionDiff",
  category: "text",
  input: "button",
  name: { zh: "修订对比", en: "Revision Diff" },
  tagline: {
    zh: "切换布局，看原句里的两处改动分到左右两栏",
    en: "Switch layouts to move inline edits into before and after columns",
  },
  description: {
    zh: "同一句发布计划有两处日期标记。切换布局时，删去的日期和新日期各自移到对应的栏。",
    en: "Follow a changed launch date as the original and replacement move from one sentence into separate columns.",
  },
  tags: ["text", "revision", "compare"],
  params: [
    slider("gap", "栏间距", "Column gap", "px", 4, 20, 2, defaults.gap),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("shift", "行间位移", "Line travel", "px", 16, 40, 2, defaults.shift),
    slider("stagger", "改动间隔", "Change delay", "ms", 0, 160, 10, defaults.stagger),
  ],
  geometry: {
    zh: "行内显示完整句子，切换时保留同一对 del 和 ins 元素，移到间距为 gap 的原文和修订栏。用 shift 调整纵向位置，用 stagger 错开两处改动。切换条与正文分开，保留增删标记与底色。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Keep the same del and ins nodes as the sentence splits into before and after columns separated by gap. Use shift for the vertical offset and stagger for the delay between edits. Space the switcher away from the text and keep the insertion and deletion marks and fills. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: { zh: "切换 2 次后两处标记都还在。", en: "Both marks remain after two switches." },
});
