import { componentPrompt } from "../shared/component-prompt";
import { elasticTabsSpec } from "./spec";

export const buildElasticTabsPrompt = componentPrompt(elasticTabsSpec, {
  geometry: {
    zh: "标签栏高 40px，标签均分舞台宽度，指示条高 4px、圆角 2px，位于文字下方 6px。切换时宽度先增加 stretch 像素再回弹到目标标签宽度。",
    en: "Use a 40px-tall tab row with tabs sharing the stage width. Place a 4px indicator with 2px corners 6px under the labels. On switch, add stretch pixels to its width before settling at the new tab width.",
  },
  behavior: [
    {
      zh: "动画未结束时再次切换，从当前位置转向最新目标，不抖动或残留旧指示条。",
      en: "Switching again before the motion ends redirects from the current position to the newest target with no jitter or leftover indicator.",
    },
    {
      zh: "标签使用 tablist 与 tab 语义，左右方向键切换并同步 aria-selected 与面板关联。",
      en: "Use tablist and tab semantics, switch with Left and Right, and keep aria-selected linked to the matching panel.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不重新挂载面板，也不为每个标签单独缓存指示条。示例只切换本地面板，不负责路由或数据加载。",
    en: "The demo does not remount panels or cache one indicator per tab. The demo switches local panels only and leaves routing or data loading to the host.",
  },
});
