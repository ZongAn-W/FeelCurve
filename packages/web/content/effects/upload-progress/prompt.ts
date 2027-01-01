import { componentPrompt } from "../shared/component-prompt";
import { uploadProgressSpec } from "./spec";

export const buildUploadProgressPrompt = componentPrompt(uploadProgressSpec, {
  geometry: {
    zh: "圆环直径为 size，描边宽 5px。上传时照片从下往上恢复亮度，分界线、容量、百分比和圆环共用进度。完成时对勾弹出，按 Escape 或再次点按取消上传。",
    en: "Use a ring of diameter size with a 5px stroke. Reveal the photo from the bottom using the same progress as the byte count, percentage, and ring. Pop the check on completion. Escape or another press cancels an active upload.",
  },
  behavior: [
    {
      zh: "上传中再次点按会取消并马上回到初始图标，旧计时不能改回完成状态。",
      en: "Pressing again mid-upload cancels and restores the starting icon, and the old timer cannot re-enter the completed state.",
    },
    {
      zh: "按钮可用 Enter 和空格开始或取消，状态名称随进度更新。",
      en: "Start or cancel with Enter and Space, and update the accessible status with progress.",
    },
    {
      zh: "减少动态效果时保留进度更新，跳过照片位移和对勾回弹。",
      en: "With reduced motion, keep progress updates but skip photo movement and check animation.",
    },
  ],
  avoid: {
    zh: "示例不读取真实文件，也不保留旧上传的回调。示例用定时器模拟进度，不发出真实上传请求。",
    en: "The demo reads no real file and never keeps callbacks from a stale upload. The demo uses a timer to simulate progress and sends no real upload request.",
  },
});
