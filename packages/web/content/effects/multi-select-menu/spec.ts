import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: multiSelectMenuSpec, instructions } = interactiveSpec({
  slug: "multi-select-menu",
  component: "MultiSelectMenu",
  category: "layout",
  input: "button",
  name: { zh: "多选下拉框", en: "Multi-Select Menu" },
  tagline: {
    zh: "展开选单，勾选多项让汇总数字更新",
    en: "Open the list and check several items to update the count",
  },
  description: {
    zh: "适用于筛选条件和收件人分组。用唯一选项集合计算总数，勾选时保持展开。",
    en: "Use this for filter options and recipient groups. Count distinct choices and keep the menu open during selection.",
  },
  tags: ["layout", "select", "options"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "用唯一选项集合计算总数，勾选时保持展开。触发键与菜单等宽，整行底色配合原生勾选框。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Count distinct choices and keep the menu open during selection. Match the trigger and menu widths and pair each checked box with a tinted row. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "选中 2 项后取消 1 项，收起仍显示 1。",
    en: "Check two and uncheck one to keep a count of one when closed.",
  },
});
