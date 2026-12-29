import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const splitFlapBoardSpec: EffectSpec = {
  slug: "split-flap-board",
  status: "live",
  category: "text",
  name: {
  zh: "翻页字牌",
  en: "Split-Flap Board",
},
  tagline: {
  zh: "点按字牌从中间裂开翻到下一行文字，每个字符依次落位",
  en: "Press the board to split its tiles at the middle and flip to the next line one character at a time",
},
  stageHint: {
  zh: "点按字牌面板",
  en: "Press the tile board",
},
  description: {
  zh: "用于演出时刻表和复古风格标题。每次切换六个字符的短句，字符格宽度保持不变，上半片先翻下、下半片再翻上，每个字符延迟 stagger 开始。",
  en: "For schedules and retro headings. Each press shows the next six-character phrase. Tile width stays fixed while top halves fall and bottom halves rise, staggered by stagger.",
},
  tags: ["text", "flap", "board", "transition"],
  params: [
    slider("flipMs", "翻转时长", "Flip duration", "ms", 160, 480, 20, 280),
    slider("stagger", "字符间隔", "Character stagger", "ms", 20, 80, 10, 40),
    slider("chars", "字符数量", "Tile count", "", 4, 8, 1, 6),
  ],
  stacks: interactionStacks("SplitFlapBoard", "split-flap-board", {
    zh: "面板可聚焦，Enter 和空格切换短句，完整短句通过 aria-live=polite 朗读一次。连续点按时以最新短句为目标，进行中的字符从当前角度继续，不叠加旧翻转层。",
    en: "Make the board focusable, switch with Enter and Space, and announce each full phrase once through aria-live=polite. Rapid presses target the newest phrase, each tile continues from its current angle, and old flip layers never stack.",
  }),
  sourcePath: "components/effects/SplitFlapBoard.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按字牌面板，每个字符依次从中间翻开，上半片先落下、下半片翻起，在 flipMs 后显示新短句。",
      "连续点按时以最新短句为目标，进行中的字符从当前角度继续，不叠加旧翻转层。",
      "面板可聚焦，Enter 和空格切换短句，完整短句通过 aria-live=polite 朗读一次。",
      "把 chars 设为 8、flipMs 设为 480ms 时窄舞台内全部字符完整显示，减少动态效果时直接替换整句。",
      "点按字牌面板后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，每个字符依次从中间翻开，上半片先落下、下半片翻起，在 flipMs 后显示新短句。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the tile board: tiles flip from the middle in sequence, top halves falling first and bottom halves rising, showing the new phrase after flipMs.",
      "Rapid presses target the newest phrase, each tile continues from its current angle, and old flip layers never stack.",
      "Make the board focusable, switch with Enter and Space, and announce each full phrase once through aria-live=polite.",
      "At eight tiles and 480ms, every tile fits the compact stage, and reduced motion swaps the whole line at once.",
      "Repeat the action quickly after press the tile board. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and tiles flip from the middle in sequence, top halves falling first and bottom halves rising, showing the new phrase after flipMs.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
