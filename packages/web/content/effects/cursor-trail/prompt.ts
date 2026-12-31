import { componentPrompt } from "../shared/component-prompt";
import { cursorTrailSpec } from "./spec";

export const buildCursorTrailPrompt = componentPrompt(cursorTrailSpec, {
  geometry: {
    zh: "每隔 spacing 像素采样，最多保留 count 个标记，经过 life 毫秒缩小淡出。images 关闭时绘制直径 size 的光点。开启时依次显示宽度为 size × 18 的图片，角度在 ±rotation 度内交替，点按或键盘切换封面。",
    en: "Sample every spacing pixels. Keep up to count marks, shrinking and fading over life milliseconds. With images off, draw dots of diameter size. With images on, cycle through images of width size × 18, vary angles within ±rotation degrees, and support click and keyboard cover changes.",
  },
  behavior: [
    {
      zh: "指针离开舞台后停止生成新点且剩余粒子自然消失，重复进入不会形成残留堆叠。",
      en: "After the pointer leaves, no new dots appear and remaining ones fade, with no buildup on re-entry.",
    },
    {
      zh: "拖尾层标记 aria-hidden，光点模式不拦截 Tab 焦点，键盘操作页面元素不受影响。",
      en: "Mark the trail layer aria-hidden, keep the dot canvas out of the tab order, and leave keyboard focus on page controls.",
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
