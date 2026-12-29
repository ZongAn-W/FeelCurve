import { componentPrompt } from "../shared/component-prompt";
import { cursorTrailSpec } from "./spec";

export const buildCursorTrailPrompt = componentPrompt(cursorTrailSpec, {
  geometry: {
    zh: "画布占满约 320×180px 的圆角舞台，最多存在 count 个粒子，初始直径 size，沿生命期缩小且透明度降到零，超出数量时回收最旧粒子。",
    en: "Fill a rounded stage of about 320×180px. Keep at most count dots that start at size pixels, shrink and fade to zero over their life, recycling the oldest when the cap is reached.",
  },
  behavior: [
    {
      zh: "指针离开舞台后停止生成新点且剩余粒子自然消失，重复进入不会形成残留堆叠。",
      en: "After the pointer leaves, no new dots appear and remaining ones fade, with no buildup on re-entry.",
    },
    {
      zh: "拖尾层标记 aria-hidden，舞台不拦截 Tab 焦点，键盘操作页面元素不受影响。",
      en: "Mark the trail layer aria-hidden, keep the stage out of the tab order, and leave keyboard focus on page controls.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不绘制超出画布边界的点，也不在每帧创建新的 DOM 节点。示例只在舞台内绘制，不替换系统光标。",
    en: "The demo draws no dots outside the canvas and adds no DOM nodes per frame. The demo draws inside its stage only and never replaces the system cursor.",
  },
});
