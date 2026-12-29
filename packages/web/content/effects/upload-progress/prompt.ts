import { componentPrompt } from "../shared/component-prompt";
import { uploadProgressSpec } from "./spec";

export const buildUploadProgressPrompt = componentPrompt(uploadProgressSpec, {
  geometry: {
    zh: "圆环边长是 size，描边宽 5px，内部图标随状态变化，完成后对勾在圆环中心缩放出现。",
    en: "The ring is size pixels square with a 5px stroke. The inner icon changes by state, and the completion check scales in at its center.",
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
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不读取真实文件，也不保留旧上传的回调。示例用定时器模拟进度，不发出真实上传请求。",
    en: "The demo reads no real file and never keeps callbacks from a stale upload. The demo uses a timer to simulate progress and sends no real upload request.",
  },
});
