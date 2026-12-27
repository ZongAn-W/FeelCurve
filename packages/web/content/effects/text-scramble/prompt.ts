import { componentPrompt } from "../shared/component-prompt";
import { SCRAMBLE_GLYPHS } from "./constants";
import { textScrambleSpec } from "./spec";

export const buildTextScramblePrompt = componentPrompt(textScrambleSpec, {
  geometry: {
    zh: `用 Intl.Segmenter 按字素拆分为 N 项。每隔 1000 / frequency 毫秒刷新。经过 t 毫秒后锁定前 floor(N × min(t / duration, 1)) 项，其余非空白项以 density / 100 的概率从 ${SCRAMBLE_GLYPHS} 取一个字符。`,
    en: `Split N graphemes with Intl.Segmenter. Refresh every 1000 / frequency milliseconds. At t milliseconds, lock the first floor(N × min(t / duration, 1)) units. For each remaining nonblank unit, substitute a character from ${SCRAMBLE_GLYPHS} with probability density / 100.`,
  },
  behavior: [
    {
      zh: "原字保留占位，随机字符绝对定位并居中。辅助技术只读原文，视觉层设 aria-hidden。原生按钮支持点击、Enter 和空格。",
      en: "Keep each original glyph in the layout and center the replacement in an absolute overlay. Expose the source text once and mark visual layers aria-hidden. Use a native replay button.",
    },
    {
      zh: "参数变化或重播时取消旧任务。从首次交互就绪时开始计时，结束、卸载或切换到减少动态效果时停止。缺少字素分段支持时保留原文。",
      en: "Cancel old work before replay or parameter changes. Start when the component is ready. Stop on completion, unmount, or reduced motion. Keep the original if grapheme segmentation is unavailable.",
    },
  ],
  avoid: {
    zh: "不要在服务端渲染时生成随机字符，也不要逐帧播报。",
    en: "Do not randomize server markup or announce individual animation frames.",
  },
});
