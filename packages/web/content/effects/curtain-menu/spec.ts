import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: curtainMenuSpec, instructions } = interactiveSpec({
  slug: "curtain-menu",
  component: "CurtainMenu",
  category: "layout",
  input: "button",
  name: { zh: "幕布预览菜单", en: "Curtain Menu" },
  tagline: {
    zh: "展开幕布菜单，移到选项上预览目的地",
    en: "Open the curtain menu and hover over a destination to preview it",
  },
  description: {
    zh: "适合旅行专题和作品集。预览图跟随指针或键盘焦点变化，选中后菜单收起，主图才切换。",
    en: "Preview destinations in a travel guide or portfolio. The thumbnail follows the pointer or keyboard focus. Selecting a destination closes the menu and updates the main image.",
  },
  tags: ["menu", "navigation", "preview"],
  params: [
    slider("stagger", "选项间隔", "Item delay", "ms", 0, 120, 10, defaults.stagger),
    slider("duration", "开合时长", "Curtain duration", "ms", 160, 800, 40, defaults.duration),
  ],
  geometry: {
    zh: "用 inset 从上向下展开菜单。每个选项比上一个晚 stagger 毫秒入场。分开记录预览项和已选项，打开时聚焦已选项。上下键切换预览，回车或点按确认，触发按钮同步 aria-expanded。",
    en: "Reveal the menu from the top with inset. Delay each item by stagger milliseconds relative to the previous item. Separate preview and selection. Focus the selected item on open. Use Up and Down to preview, Enter or a tap to confirm, and aria-expanded on the trigger.",
  },
  boundary: {
    zh: "按 Escape 保留原图并还焦。焦点离开菜单时收起，隐藏的选项无法用 Tab 聚焦。",
    en: "Escape keeps the original image and restores focus. Close on focus exit and keep hidden options out of the tab order.",
  },
});
