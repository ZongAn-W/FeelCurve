import { componentPrompt } from "../shared/component-prompt";
import { textStickerHighlightSpec } from "./spec";

export const buildTextStickerHighlightPrompt = componentPrompt(textStickerHighlightSpec, {
  geometry: {
    zh: "文字单行居中，高亮层高为文字高度的 thickness 百分比，底边对齐文字基线下方 4px，水平倾斜 skew 度，端帽圆角，位于文字层后。",
    en: "Center one line of text. The marker layer spans thickness percent of the text height, sits 4px below the baseline, tilts by skew degrees with rounded caps, and stays behind the glyphs.",
  },
  behavior: [
    {
      zh: "移出且失去焦点时高亮沿原方向向左收回，再次进入从左侧重新开始，不留下半截色块。",
      en: "Leaving and losing focus retracts the marker leftward, re-entry starts from the left, and no partial stroke remains.",
    },
    {
      zh: "短语可聚焦，聚焦时高亮出现，移走焦点后收回，不拦截空格与 Enter 的默认行为，正文按完整短语朗读。",
      en: "Give the phrase focus to reveal the marker, retract it on blur, leave Space and Enter unclaimed, and keep the copy readable as one phrase.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不通过改文字颜色来模拟高亮，也不在悬停时替换文案。示例只高亮一个短语，不处理跨行选区。",
    en: "The demo does not change text color to fake emphasis and does not swap copy on hover. The demo highlights one phrase and does not handle multi-line selections.",
  },
});
