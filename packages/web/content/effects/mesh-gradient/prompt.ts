import { componentPrompt } from "../shared/component-prompt";
import { meshGradientSpec } from "./spec";

export const buildMeshGradientPrompt = componentPrompt(meshGradientSpec, {
  geometry: {
    zh: "舞台约 320×200px，圆角裁切。将四个色团错开放置，各放大 scale 倍，模糊半径设为 blur / scale 像素，让它们以不同相位漂移。",
    en: "Clip four overlapping colors to a rounded 320×200px stage. Scale each by scale, blur it by blur / scale pixels, and stagger the drift cycles.",
  },
  behavior: [
    {
      zh: "页面隐藏时停止帧循环，回到前台后不补算离屏期间的时间。",
      en: "Stop the frame loop while the page is hidden and do not replay elapsed hidden time on return.",
    },
    {
      zh: "舞台可通过 Tab 聚焦，按 Enter 或空格切换暂停并更新可访问名称。",
      en: "Make the stage tabbable, toggle pause with Enter or Space, and update its accessible label.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不绘制文字，也不在帧循环中重新创建渐变对象。示例只提供背景，正文和对比度由宿主容器决定。",
    en: "The demo renders no text and avoids recreating gradients inside the frame loop. The demo supplies only the backdrop. The host container owns foreground contrast.",
  },
});
