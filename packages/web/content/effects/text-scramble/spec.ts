import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { SCRAMBLE } from "./constants";

const slug = "text-scramble";

export const textScrambleSpec: EffectSpec = {
  slug,
  status: "live",
  category: "text",
  name: { zh: "文字解码", en: "Text Scramble" },
  tagline: {
    zh: "点击重播，跳动的字符从左到右还原成原文",
    en: "Press Replay to resolve a flicker of random characters into the original text from left to right",
  },
  description: {
    zh: "用在短标题或片头。每个字保留原来的宽度，只在尚未解码的位置切换字符。频率决定变化有多快，时长决定多久能读到整句。",
    en: "For short headings and title sequences. Each character keeps its width while unresolved positions cycle through symbols. Frequency controls the flicker and duration sets when the full line becomes readable.",
  },
  stageHint: {
    zh: "点击文字或按空格重播",
    en: "Click the text or press Space to replay",
  },
  tags: ["text", "scramble", "decode", "glitch", "文字解密", "乱码"],
  params: [
    slider("duration", "解码时长", "Duration", "ms", 300, 3000, 50, SCRAMBLE.duration),
    slider("frequency", "变化频率", "Frequency", "Hz", 4, 30, 1, SCRAMBLE.frequency),
    slider("density", "随机字符占比", "Scramble density", "%", 0, 100, 5, SCRAMBLE.density),
  ],
  stacks: componentStacks("TextScramble", slug, {
    react: {
      zh: "用 useMemo 分段。参数或重播次数变化时在 useEffect 里重新计时，清理时取消上一帧请求。",
      en: "Memoize segments with useMemo. Restart timing in useEffect when settings or the replay count change. Cancel the pending frame on cleanup.",
    },
    vue: {
      zh: "用 computed 分段，watch 监听重播和参数变化，用 onCleanup 取消旧的帧请求。",
      en: "Use computed for segmentation. Watch replay and parameter changes and cancel the pending frame with onCleanup.",
    },
    vanilla: {
      zh: "先读取原始文本，再用 textContent 更新各字符的覆盖层。保存帧请求编号。",
      en: "Read the original text first. Update the overlays via textContent and retain the frame request ID.",
    },
    gsap: {
      zh: "用线性 gsap.to 推进 0 到 1 的进度。按频率限制 onUpdate 的字符替换，重播前 kill 旧动画。",
      en: "Tween progress from 0 to 1 with a linear gsap.to. Throttle replacements in onUpdate and kill the old tween before replay.",
    },
  }),
  sourcePath: "components/effects/TextScramble.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "中文、组合重音和连写表情按完整字素显示。",
      "保留原文空格和换行，动画前后文本宽高不变。",
      "已还原的前缀不再变化，到达设定时长后逐字匹配原文。",
      "随机字符占比为 0 时始终显示原文。",
      "连续点击重播时只有最后一次继续运行，卸载后没有残留帧请求。",
      "键盘可重播，读屏只读一次原文并忽略随机字符。",
      "开启 prefers-reduced-motion 时立即显示原文。",
    ],
    en: [
      "Chinese characters, combining accents, and joined emoji stay intact.",
      "Spaces and line breaks survive. Width and height stay constant.",
      "The resolved prefix never changes again and the final text exactly matches the source.",
      "At zero density, the source text stays visible.",
      "Only the latest replay runs. No frame requests survive unmount.",
      "Keyboard users can replay. Screen readers read the source once and skip random symbols.",
      "With prefers-reduced-motion enabled, show the original text immediately.",
    ],
  },
  previewWidth: 300,
};
