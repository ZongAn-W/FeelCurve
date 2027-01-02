import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: bulkActionBarSpec, instructions } = interactiveSpec({
  slug: "bulk-action-bar",
  component: "BulkActionBar",
  category: "layout",
  input: "button",
  name: { zh: "多选批量操作栏", en: "Bulk Action Bar" },
  tagline: {
    zh: "选中条目后操作栏升起，清空选择后落下",
    en: "Select rows to raise an action bar and clear the selection to lower it",
  },
  description: {
    zh: "适用于文件多选和相册整理。从选中项集合计算数量，数量从零变正时上移 lift 像素。",
    en: "Use this for file selection and album organization. Derive the count from selected IDs and rise by lift pixels when it first becomes positive.",
  },
  tags: ["list", "selection", "toolbar"],
  params: [
    slider("lift", "上浮距离", "Rise distance", "px", 8, 36, 4, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "从选中项集合计算数量，数量从零变正时上移 lift 像素。清空键用灰底，仅选中图片保留框与对勾。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Derive the count from selected IDs and rise by lift pixels when it first becomes positive. Use a gray Clear key and keep outlines and checkmarks on selected photos only. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "同一项只计一次，清空后焦点回到列表。",
    en: "Count each row once and return focus to the list after clearing.",
  },
});
