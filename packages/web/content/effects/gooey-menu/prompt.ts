import { componentPrompt } from "../shared/component-prompt";
import { gooeyMenuSpec } from "./spec";

export const buildGooeyMenuPrompt = componentPrompt(gooeyMenuSpec, {
  geometry: {
    zh: "主按钮直径 52px，固定在舞台下部居中。三个直径 44px 的子按钮呈扇形展开。左右两项各向外移 34 + 0.6 × spread 像素，向上移 22 + 0.4 × spread 像素，中间一项向上移 44 + 0.62 × spread 像素。",
    en: "Anchor a 52px button near the bottom center. Fan out three 44px buttons. Move the outer buttons outward by 34 + 0.6 × spread pixels and up by 22 + 0.4 × spread pixels. Raise the middle one by 44 + 0.62 × spread pixels.",
  },
  behavior: [
    {
      zh: "展开动画中点按主按钮会反向收起，最后只保留主按钮。",
      en: "Pressing the main button mid-open reverses into a collapse that leaves only the main button.",
    },
    {
      zh: "用 Enter 或空格开合，Tab 只在展开后进入子项，按 Escape 收起并回到主按钮。",
      en: "Toggle with Enter or Space, include sub-items in Tab only while open, and return focus on Escape.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不把图标放进滤镜层，收起后的子项不会进入 Tab 顺序。示例提供三个子项，不承担路由跳转。",
    en: "Keep icons outside the filtered layer and remove closed sub-buttons from the tab order. The demo offers three sub-actions and performs no navigation.",
  },
});
