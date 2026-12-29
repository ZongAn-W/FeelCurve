import { componentPrompt } from "../shared/component-prompt";
import { copyConfirmationSpec } from "./spec";

export const buildCopyConfirmationPrompt = componentPrompt(copyConfirmationSpec, {
  geometry: {
    zh: "按钮为圆角胶囊，图标尺寸为 iconSize，文字与图标间距 8px，按钮高度固定不跳动。",
    en: "Use a rounded pill button with an iconSize icon, 8px between icon and label, and a fixed height.",
  },
  behavior: [
    {
      zh: "剪贴板写入失败时立即恢复原图标，不进入成功状态。",
      en: "If clipboard access fails, restore the original icon immediately without showing success.",
    },
    {
      zh: "按钮可用 Enter 和空格触发，并在状态变化时更新 aria-label。",
      en: "Trigger the button with Enter and Space, and update its aria-label when the state changes.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不依赖具体剪贴板库，也不在失败时伪装成功。示例演示剪贴板成功路径，权限失败时不会显示对勾。",
    en: "The demo needs no clipboard package and must not fake success when writing fails. The demo shows the clipboard success path and never shows a check when permission fails.",
  },
});
