import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "spring-checkbox";
export const springCheckboxSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "弹性复选框", en: "Spring Checkbox" },
  tagline: {
    zh: "勾选任务时方框收缩回弹，对勾随笔画出现",
    en: "Check a task to bounce the box and draw the checkmark",
  },
  description: {
    zh: "核对发布清单时随时查看完成数。勾选任务时方框收缩回弹，对勾随笔画出现。",
    en: "Track completion on a publishing checklist. Check a task to bounce the box and draw the checkmark.",
  },
  stageHint: {
    zh: "点按任务或聚焦后按空格勾选",
    en: "Click a task or press Space to check it",
  },
  tags: ["tasks", "checklist", "待办清单", "list"],
  params: [
    slider("shrink", "收缩幅度", "Compression", "%", 5, 35, 5, defaults.shrink),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("SpringCheckbox", slug, {
    zh: "取消勾选后移除划线，完成数按已选行数重新计算。",
    en: "Remove the line on uncheck and recompute the count from checked rows.",
  }),
  sourcePath: "components/effects/SpringCheckbox.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "勾选第 2 行，完成数从 0 变 1，再按一次回到 0。",
      "空格或 Enter 切换当前行，按住 Enter 只切换一次。勾选时划线从左向右展开，取消时收回，aria-checked 同步更新。",
      "取消勾选后移除划线，完成数按已选行数重新计算。",
      "先勾选两项，再取消第一项，只剩第二项有对勾。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Check row 2 to change the completed count from 0 to 1. Toggle it again to return to 0.",
      "Space or Enter toggles the focused row. Holding Enter toggles it once. Draw the line from left to right on check and retract it on uncheck. Keep aria-checked in sync.",
      "Remove the line on uncheck and recompute the count from checked rows.",
      "Check two tasks and clear the first. Only the second keeps its checkmark.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
