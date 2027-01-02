import { componentPrompt } from "../shared/component-prompt";
import { floatingLabelInputSpec } from "./spec";

export const buildFloatingLabelInputPrompt = componentPrompt(floatingLabelInputSpec, {
  geometry: {
    zh: "输入框高 62px 占满舞台宽，未浮动标签垂直居中且字号 15px，浮动态字号为 labelSize、上移 offset 像素，聚焦时用蓝紫色底和同色系标签提示输入位置。保存成功时底色转绿，空值提交时转红。",
    en: "Use a 62px-tall input across the stage. The resting label is 15px and vertically centered. Floated, it becomes labelSize and lifts offset pixels, with an indigo fill and label on focus. Tint the field green on save and red on empty submission.",
  },
  behavior: [
    {
      zh: "输入为空时失焦，标签落回；输入非空时失焦，标签留在上方。快速聚焦失焦不出现重影或文字重叠。",
      en: "An empty field drops its label on blur while a filled field keeps it up. Quick focus changes create no ghost labels or overlap.",
    },
    {
      zh: "输入框可用 Tab 聚焦，Enter 切换保存状态，标签通过 label for 关联，错误信息用 aria-describedby 关联并在状态变化时播报。",
      en: "Reach the field with Tab, toggle saved state with Enter, bind the label through for, and connect errors through aria-describedby with announced changes.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不改输入框高度来容纳标签，也不在聚焦时移除输入框的可见标签。示例只校验是否为空，不提交真实账号或邮箱。",
    en: "The demo does not change input height for the label and never removes the visible label on focus. The demo only checks for empty input and submits no real account or email.",
  },
});
