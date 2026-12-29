import { componentPrompt } from "../shared/component-prompt";
import { typewriterDialogSpec } from "./spec";

export const buildTypewriterDialogPrompt = componentPrompt(typewriterDialogSpec, {
  geometry: {
    zh: "气泡约占舞台宽，高约 76px，短句在窄屏下可换行，光标宽 2px 并跟随最后一个字符，气泡高度保持不变。",
    en: "Let the bubble span the stage at about 76px tall. Allow short messages to wrap on narrow screens. The 2px caret follows the last character while bubble height stays fixed.",
  },
  behavior: [
    {
      zh: "连续快速点按时只排队下一句，不在同一帧重复启动多个计时器，组件卸载时清空计时器。",
      en: "Rapid presses queue only one next phrase, never start duplicate timers in one frame, and clear timers on unmount.",
    },
    {
      zh: "气泡区域可聚焦，Enter 与空格触发下一步，闪烁光标标记 aria-hidden，状态区朗读完整句子。",
      en: "Make the bubble focusable, trigger with Enter and Space, mark the caret aria-hidden, and announce the full sentence through a status region.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不使用字距变化模拟输入，也不在退格时改变容器宽度。示例只使用本地短句，不连接真实对话服务。",
    en: "The demo never fakes typing with letter spacing and never changes container width during deletion. The demo uses local phrases only and connects to no chat service.",
  },
});
