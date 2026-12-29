import type { Localized } from "../types";
import { componentStacks } from "./component-stacks";

export function interactionStacks(name: string, slug: string, rule: Localized) {
  return componentStacks(name, slug, {
    react: {
      zh: "用 state 保存交互状态，用 ref 访问控件。" + rule.zh,
      en: "Use state for interaction and refs for controls. " + rule.en,
    },
    vue: {
      zh: "用 ref 保存状态，从 computed 派生显示值。" + rule.zh,
      en: "Store state in refs and derive display values with computed. " + rule.en,
    },
    vanilla: {
      zh: "在实例闭包中保存状态，更新时保留焦点节点。" + rule.zh,
      en: "Keep state in the instance closure and preserve focused nodes on updates. " + rule.en,
    },
    gsap: {
      zh: "新输入打断旧动画时用 overwrite 替换过渡。" + rule.zh,
      en: "Use overwrite when new input interrupts a tween. " + rule.en,
    },
  });
}
