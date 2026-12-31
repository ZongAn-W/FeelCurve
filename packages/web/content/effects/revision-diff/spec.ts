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
    zh: "切换对比方式，删改文字从行内排到两侧",
    en: "Switch views to move inline edits into separate columns",
  },
  description: {
    zh: "适用于文案审阅和版本核对。保留删除线和新增标记，切换时只改变排布。",
    en: "Use this for copy review and version checks. Keep deletion and insertion marks while changing the layout.",
  },
  tags: ["text", "revision", "compare"],
  params: [
    slider("gap", "栏间距", "Column gap", "px", 4, 20, 2, defaults.gap),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "保留删除线和新增标记，切换时只改变排布。",
    en: "Keep deletion and insertion marks while changing the layout.",
  },
  boundary: { zh: "切换 2 次后两处标记都还在。", en: "Both marks remain after two switches." },
});
