import { componentPrompt } from "../shared/component-prompt";
import { inputErrorShakeSpec } from "./spec";

export const buildInputErrorShakePrompt = componentPrompt(inputErrorShakeSpec, {
  geometry: {
    zh: "输入框高 56px，右侧放提交按钮。错误文字放在下方 8px 处，抖动只应用在输入框外壳上。",
    en: "Use a 56px field with the submit button on the right. Place the error message 8px below it and shake only the field shell.",
  },
  behavior: [
    {
      zh: "输入内容改变时立即停止抖动，保留已有字符和选区。",
      en: "Editing the field stops the shake immediately and keeps existing characters and selection.",
    },
    {
      zh: "按 Enter 提交，按 Escape 清除错误，错误提示通过 aria-describedby 关联。",
      en: "Enter submits, Escape clears the error, and aria-describedby links the field to the error text.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不改写用户的输入，也不把错误提示放在抖动层内。示例只校验非空和包含 @，真实规则由调用方提供。",
    en: "The demo never rewrites user input or places the error text inside the shaking layer. The demo checks only for content with an @ sign. The host app supplies production rules.",
  },
});
