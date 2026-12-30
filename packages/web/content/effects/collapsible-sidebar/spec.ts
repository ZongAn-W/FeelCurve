import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: collapsibleSidebarSpec, instructions } = interactiveSpec({
  slug: "collapsible-sidebar",
  component: "CollapsibleSidebar",
  category: "layout",
  input: "button",
  name: { zh: "折叠侧边栏", en: "Collapsible Sidebar" },
  tagline: {
    zh: "点按侧栏开关，文字收起后只保留图标",
    en: "Press the sidebar control to hide labels and leave the icons in place",
  },
  description: {
    zh: "适用于文档目录和工作区导航。侧栏在 44px 与 width 之间过渡，右侧内容占满剩余空间。",
    en: "Use this for documentation menus and workspace navigation. Transition the rail between 44px and width and let the content fill the remainder.",
  },
  tags: ["sidebar", "navigation", "collapse"],
  params: [
    slider("width", "展开宽度", "Open width", "px", 88, 140, 4, defaults.width),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "侧栏在 44px 与 width 之间过渡，右侧内容占满剩余空间。",
    en: "Transition the rail between 44px and width and let the content fill the remainder.",
  },
  boundary: {
    zh: "收起时保留可访问名称，主栏始终可见。",
    en: "Retain accessible names when collapsed and keep the main pane visible.",
  },
});
