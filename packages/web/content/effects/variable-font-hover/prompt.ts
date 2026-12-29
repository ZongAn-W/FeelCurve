import { componentPrompt } from "../shared/component-prompt";
import { variableFontHoverSpec } from "./spec";

export const buildVariableFontHoverPrompt = componentPrompt(variableFontHoverSpec, {
  geometry: {
    zh: "标题占满舞台一行，每个字符用独立内联块包裹，布局宽度不变，水平缩放以字符中心为原点，影响半径约 70px。",
    en: "Set the word across one stage row. Wrap each character in its own inline block, preserve layout width, scale horizontally from the character center, and use a 70px influence radius.",
  },
  behavior: [
    {
      zh: "指针离开标题后所有字符在 duration 内恢复，标题不换行。",
      en: "After the pointer leaves, every character returns within duration and the headline never wraps.",
    },
    {
      zh: "标题可聚焦，左右方向键移动影响中心，每个字符仍按正常顺序被朗读。",
      en: "Focus the headline, move the influence with Left and Right, and keep the word readable in normal order.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不改变字符间距和行高，也不加载额外字体文件。示例用字重和水平缩放模拟可变轴，未加载可变的宽度轴。",
    en: "Never change tracking or line height, and load no extra font files. The demo simulates variable axes with weight and horizontal scaling, without loading a width-axis font.",
  },
});
