import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: transferListSpec, instructions } = interactiveSpec({
  slug: "transfer-list",
  component: "TransferList",
  category: "layout",
  input: "button",
  name: { zh: "双栏移选器", en: "Transfer List" },
  tagline: {
    zh: "选中成员后点箭头，沿弧线移入另一栏",
    en: "Select members and use an arrow to move them along an arc",
  },
  description: {
    zh: "在候选名单里勾选一人或多人，点箭头将他们移入团队。卡片沿弧线依次跨栏，其余成员自动补位。",
    en: "Select one or more people and move them to the team. Each card follows an arc as the other members close the gaps.",
  },
  tags: ["layout", "transfer", "columns"],
  params: [
    slider("gap", "栏间距", "Column gap", "px", 4, 20, 2, defaults.gap),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("arc", "跨栏弧高", "Arc height", "px", 0, 24, 2, defaults.arc),
    slider("stagger", "逐项间隔", "Row delay", "ms", 0, 120, 10, defaults.stagger),
    slider("tilt", "移动倾角", "Flight tilt", "°", 0, 18, 2, defaults.tilt),
  ],
  geometry: {
    zh: "用稳定 ID 保持成员节点，按 gap 留出栏距。按 stagger 逐项跨栏，途中抬高 arc 像素并倾斜 tilt 度。两侧依原序补位，移动后清除勾选。候选区用灰底，已选区用青绿底，勾选后再强调条目。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Keep stable member nodes and separate columns with gap. Stagger transfers by stagger, lifting each member by arc pixels and rotating by tilt degrees at the midpoint. Reflow both lists in original order and clear selection. Use gray for the pool and pale teal for the team, with a stronger fill on checked items. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "移出 2 项再退回 1 项，右侧只留 1 项。",
    en: "Send two and return one to leave one on the right.",
  },
});
