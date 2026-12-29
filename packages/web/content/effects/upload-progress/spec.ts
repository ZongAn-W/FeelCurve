import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const uploadProgressSpec: EffectSpec = {
  slug: "upload-progress",
  status: "live",
  category: "pointer",
  name: {
  zh: "文件上传进度",
  en: "Upload Progress Ring",
},
  tagline: {
  zh: "点按上传后圆环填满，结束时切换到完成图标",
  en: "Press upload to fill a progress ring, then switch to a completion icon",
},
  stageHint: {
  zh: "点按上传按钮",
  en: "Press the upload button",
},
  description: {
  zh: "用于附件上传入口。演示用定时进度模拟传输，过程中可取消，完成后短暂显示结果再回到可上传状态。",
  en: "For attachment upload controls. A timed simulation drives progress, cancellation is available mid-flight, and completion briefly shows a result before resetting.",
},
  tags: ["button", "progress", "upload", "async"],
  params: [
    slider("size", "圆环尺寸", "Ring size", "px", 56, 96, 4, 72),
    slider("progressMs", "进度时长", "Progress duration", "ms", 1200, 4000, 100, 2400),
    slider("successMs", "完成停留", "Success hold", "ms", 500, 1600, 100, 1000),
  ],
  stacks: interactionStacks("UploadProgress", "upload-progress", {
    zh: "按钮可用 Enter 和空格开始或取消，状态名称随进度更新。上传中再次点按会取消并马上回到初始图标，旧计时不能改回完成状态。",
    en: "Start or cancel with Enter and Space, and update the accessible status with progress. Pressing again mid-upload cancels and restores the starting icon, and the old timer cannot re-enter the completed state.",
  }),
  sourcePath: "components/effects/UploadProgress.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按上传按钮，圆环在 progressMs 内从 0 填到 100%，随后显示对勾并在 successMs 后复原。",
      "上传中再次点按会取消并马上回到初始图标，旧计时不能改回完成状态。",
      "按钮可用 Enter 和空格开始或取消，状态名称随进度更新。",
      "把 size 设为 96px 并快速开始再取消，圆环和对勾始终居中且不溢出边框。",
      "点按上传按钮后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，圆环在 progressMs 内从 0 填到 100%，随后显示对勾并在 successMs 后复原。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the upload button: the ring fills from 0 to 100% over progressMs, then shows a check and resets after successMs.",
      "Pressing again mid-upload cancels and restores the starting icon, and the old timer cannot re-enter the completed state.",
      "Start or cancel with Enter and Space, and update the accessible status with progress.",
      "At 96px, starting and canceling quickly keeps the ring and check centered inside the border.",
      "Repeat the action quickly after press the upload button. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the ring fills from 0 to 100% over progressMs, then shows a check and resets after successMs.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
