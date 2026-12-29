import { componentPrompt } from "../shared/component-prompt";
import { scrollCurtainRevealSpec } from "./spec";

export const buildScrollCurtainRevealPrompt = componentPrompt(scrollCurtainRevealSpec, {
  geometry: {
    zh: "面板高约 190px，幕帘由 panels 条竖幅组成，滚动进度从 0 到 1 时中缝从 0 增至 maxGap% 舞台宽，每条幕帘增加最多 fold 度透视倾斜。",
    en: "The panel is about 190px tall. Split the curtain into panels strips. As scroll progress runs from 0 to 1, the gap opens from 0 to maxGap percent of the stage width and each strip gains up to fold degrees of perspective tilt.",
  },
  behavior: [
    {
      zh: "向上滚回顶部时幕帘重新合拢并遮住图像，快速往返滚动时开合跟随当前进度，不留下撕裂缝隙。",
      en: "Scrolling back to the top closes the curtain over the image, and rapid reversing tracks current progress without torn gaps.",
    },
    {
      zh: "滚动面板可聚焦，方向键与 PageDown 滚动，Home 与 End 到首尾，揭示后的标题可进入 Tab 顺序。",
      en: "Make the scroll panel focusable, scroll with arrow keys, PageDown, Home, and End, and let the revealed title enter the tab order.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不在滚动事件里创建新图层，也不让幕帘在合拢时挡住滚动面板本身的焦点框。示例只演示一扇内嵌幕帘，不覆盖页面其他内容。",
    en: "The demo adds no layers during scroll events and keeps the curtain from covering the scroll panel's focus ring when closed. The demo presents one embedded curtain and covers no other page content.",
  },
});
