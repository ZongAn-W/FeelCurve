import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: kanbanDragDropSpec, instructions } = interactiveSpec({
  slug: "kanban-drag-drop",
  component: "KanbanDragDrop",
  category: "pointer",
  input: "drag",
  name: { zh: "看板跨列拖拽", en: "Kanban Drag and Drop" },
  tagline: {
    zh: "拖动任务跨过中线，松手后任务落入另一列",
    en: "Drag a task past the midpoint and release to move it to the other column",
  },
  description: {
    zh: "适用于任务分派和审批看板。用任务中心判断目标列，拖动时预留虚线落点。",
    en: "Use this for task assignment and review boards. Use the task center to pick a column and mark the drop slot with a dashed outline.",
  },
  tags: ["list", "kanban", "drag"],
  params: [
    slider("lift", "抬升距离", "Lift distance", "px", 2, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "用任务中心判断目标列，拖动时预留虚线落点。只让空列和拖入目标显示虚线，任务卡用实色。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Use the task center to pick a column and mark the drop slot with a dashed outline. Use a solid task card and dashed targets for empty lanes and drag feedback. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "按 Escape 或取消指针时回原列，键盘可直接切换列。",
    en: "Restore the original column on Escape or pointer cancellation and allow keyboard moves.",
  },
});
