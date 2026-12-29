import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "color-fan";
export const colorFanSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "纸扇色卡", en: "Swatch Fan" },
  tagline: {
    zh: "点一张色卡，纸扇绕底部展开，选中的颜色抬起",
    en: "Pick a swatch to lift it above a fan of colors",
  },
  description: {
    zh: "主题编辑器里可以快速比较五种品牌色。点一张色卡，纸扇绕底部展开，选中的颜色抬起。",
    en: "Compare five brand colors in a theme editor. Pick a swatch to lift it above a fan of colors.",
  },
  stageHint: {
    zh: "点选扇面上的色卡，或按 Tab 后用空格选择",
    en: "Pick a swatch or use Tab and Space",
  },
  tags: ["swatches", "palette", "纸扇色卡"],
  params: [
    slider("spread", "展开角度", "Fan angle", "°", 80, 128, 8, defaults.spread),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("ColorFan", slug, {
    zh: "切换时同步更新色号和层级，重复选中同一色卡不叠加位移。",
    en: "Update the hex code and stacking order together. Repeated selection never adds displacement.",
  }),
  sourcePath: "components/effects/ColorFan.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "选第 1 张再选第 5 张，只有最后一张抬起，色号同步。",
      "Tab 逐张聚焦，按空格选色，一次只能选中一张。",
      "切换时同步更新色号和层级，重复选中同一色卡不叠加位移。",
      "将展开角度设为 80°，两端色卡分别旋转 −40° 和 40°。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Select swatches 1 and 5 in turn. Only the fifth stays raised and its hex code appears.",
      "Tab between swatches and select one with Space.",
      "Update the hex code and stacking order together. Repeated selection never adds displacement.",
      "Set the spread to 80°. The outer swatches rotate to −40° and 40°.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
