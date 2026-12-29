import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "rgb-mixer";
export const rgbMixerSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "三色混合器", en: "RGB Mixer" },
  tagline: {
    zh: "拖动三条滑轨，色块和十六进制色号同步更新",
    en: "Move three sliders to mix a color and update its hex code",
  },
  description: {
    zh: "设计系统里可以逐个通道微调主题色。拖动三条滑轨，色块和十六进制色号同步更新。",
    en: "Fine-tune theme colors one channel at a time. Move three sliders to mix a color and update its hex code.",
  },
  stageHint: {
    zh: "拖动调色，聚焦滑轨后按方向键按步长调节",
    en: "Drag for precision or use arrow keys for larger steps",
  },
  tags: ["rgb", "channels", "三色推子", "slider"],
  params: [
    slider("step", "键盘步长", "Keyboard step", "", 1, 17, 1, defaults.step),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("RgbMixer", slug, {
    zh: "拖动精确到 1，键盘越界时截断，其他两个通道保持原值。",
    en: "Drag in units of one. Clamp keyboard input and preserve the other channels.",
  }),
  sourcePath: "components/effects/RgbMixer.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "红色从 100 调到 105，绿和蓝保持 150 和 200，色号为 #6996C8。",
      "方向键按键盘步长调整当前通道，Home 和 End 到两端。",
      "拖动精确到 1，键盘越界时截断，其他两个通道保持原值。",
      "三条滑轨都设为 0 时色号为 #000000，都设为 255 时为 #FFFFFF。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Raise red from 100 to 105. Green and blue remain 150 and 200. The result is #6996C8.",
      "Arrow keys use the configured step. Home and End reach both limits.",
      "Drag in units of one. Clamp keyboard input and preserve the other channels.",
      "Set all channels to 0 for #000000 and to 255 for #FFFFFF.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
