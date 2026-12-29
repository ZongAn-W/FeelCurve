import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "radial-menu";
export const radialMenuSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "径向菜单", en: "Radial Menu" },
  tagline: {
    zh: "点开加号，四个素材入口沿圆周向外展开",
    en: "Press plus to spread four media choices around a circle",
  },
  description: {
    zh: "在编辑器里集中放置插入素材的操作。点开加号，四个素材入口沿圆周向外展开。",
    en: "Group insertion tools in an editor. Press plus to spread four media choices around a circle.",
  },
  stageHint: {
    zh: "点按中央按钮，选择一种素材",
    en: "Press the center button and choose a media type",
  },
  tags: ["actions", "launcher", "环形散开"],
  params: [
    slider("radius", "展开半径", "Menu radius", "px", 52, 84, 4, defaults.radius),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("RadialMenu", slug, {
    zh: "收起时选项不可聚焦，焦点移到组外时自动关闭。",
    en: "Make collapsed choices inert and close when focus leaves the group.",
  }),
  sourcePath: "components/effects/RadialMenu.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "展开 4 个入口，选第 2 项后菜单收起，焦点回到主按钮。",
      "Tab 进入选项，按 Enter 选择，Escape 关闭且保留原选择。",
      "收起时选项不可聚焦，焦点移到组外时自动关闭。",
      "半径设为 68px，四个选项的中心与主按钮中心相距 68px。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Open four choices and pick the second. The menu closes and focus returns to the trigger.",
      "Tab through choices. Enter selects. Escape closes without changing the selection.",
      "Make collapsed choices inert and close when focus leaves the group.",
      "At a radius of 68px, each option center sits 68px from the trigger center.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
