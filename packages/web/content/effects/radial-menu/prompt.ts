import { componentPrompt } from "../shared/component-prompt";
import { radialMenuSpec } from "./spec";
export const buildRadialMenuPrompt = componentPrompt(radialMenuSpec, {
  geometry: {
    zh: "从上方起顺时针放置四个按钮，间隔 90°，中心距为 radius。每项延迟前一项 duration/6，收起时回到原点。",
    en: "Place four buttons clockwise from the top at 90° intervals and distance radius. Stagger by duration/6 and collapse back to the origin.",
  },
  behavior: [
    {
      zh: "Tab 进入选项，按 Enter 选择，Escape 关闭且保留原选择。",
      en: "Tab through choices. Enter selects. Escape closes without changing the selection.",
    },
    {
      zh: "收起时选项不可聚焦，焦点移到组外时自动关闭。",
      en: "Make collapsed choices inert and close when focus leaves the group.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "长标签和更多选项适合纵向列表。",
    en: "Use a vertical list for longer labels or more choices.",
  },
});
