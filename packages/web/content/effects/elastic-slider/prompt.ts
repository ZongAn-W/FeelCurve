import { componentPrompt } from "../shared/component-prompt";
import { elasticSliderSpec } from "./spec";

export const buildElasticSliderPrompt = componentPrompt(elasticSliderSpec, {
  geometry: {
    zh: "固定轨道宽度为 w，x 为指针相对左端的坐标。预览 round(100 × clamp(x, 0, w) / w)。令 d = x - clamp(x, 0, w)，对应端点偏移 stretch × d / (40 + |d|) 像素。",
    en: "With fixed rail width w and pointer x relative to its left, preview round(100 × clamp(x, 0, w) / w). Let d = x - clamp(x, 0, w). Offset the pulled end by stretch × d / (40 + |d|) pixels.",
  },
  behavior: [
    {
      zh: "原生 range 输入提供键盘操作和 aria-valuetext。捕获主指针，保留 pan-y。松手重新计算读数，按 returnMs 毫秒回弹。丢失捕获时撤销。",
      en: "Use a native range input with aria-valuetext. Capture the primary pointer with pan-y. Recompute on release, then spring back over returnMs milliseconds. Cancel on lost capture.",
    },
  ],
  avoid: {
    zh: "不要用伸长后的轨道测量指针位置。",
    en: "Never measure pointer travel on the stretched track.",
  },
});
