import { componentPrompt } from "../shared/component-prompt";
import { accordionSpec } from "./spec";

export const buildAccordionPrompt = componentPrompt(accordionSpec, {
  geometry: {
    zh: "标题高度随条目数和可用空间调整，最高 48px。展开时正文区域从 0 过渡到内容高度，条目间距为 gap。",
    en: "Fit headers to the item count and available height, up to 48px each. Animate the answer from zero to its content height and leave gap between items.",
  },
  behavior: [
    {
      zh: "连续点按不同标题时，以最后一次选择为准且不叠加中间高度。",
      en: "When headers are pressed quickly, the last choice wins without stacking intermediate heights.",
    },
    {
      zh: "用 Tab 聚焦标题并按 Enter 或空格开合，收起后的正文不能聚焦。",
      en: "Tab to a header and use Enter or Space to toggle it. Collapsed content must not receive focus.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不加入路由切换，也不依赖固定的正文高度。示例正文为固定文案，真实项目可替换成任意内容。",
    en: "The demo adds no routing and assumes no fixed answer height. The demo uses fixed answer text. Replace it with arbitrary content in production.",
  },
});
