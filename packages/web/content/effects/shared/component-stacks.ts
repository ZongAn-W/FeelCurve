import type { EffectSpec, Localized, NumberParam, Stack } from "../types";

export function slider(
  key: string,
  zh: string,
  en: string,
  unit: string,
  min: number,
  max: number,
  step: number,
  value: number,
): NumberParam {
  return { kind: "number", key, label: { zh, en }, unit, min, max, step, default: value };
}

export const pendingVerification: EffectSpec["verified"] = {
  status: "pending",
  note: {
    zh: "演示和提示词共用参数；尚未在真实 Cursor / Claude Code 项目里跑过验收。",
    en: "Demo and prompt share the same parameters; not yet tested in a real Cursor or Claude Code project.",
  },
};

// Keep file scope and dependency guidance consistent across the four targets.
export function componentStacks(
  name: string,
  slug: string,
  implementation: Record<Stack, Localized>,
): EffectSpec["stacks"] {
  const file = `components/effects/${name}`;
  const init = name[0].toLowerCase() + name.slice(1);
  return {
    react: {
      label: "React + Tailwind + Motion",
      context: {
        zh: "React 19、TypeScript、Tailwind CSS v4 和 Motion v14",
        en: "React 19, TypeScript, Tailwind CSS v4, and Motion v14",
      },
      files: [`${file}.tsx`],
      deps: ["motion@14"],
      depsNote: {
        zh: "从 motion/react 引入已有的 Motion v14。不要安装新依赖。",
        en: "Use the installed Motion v14 via motion/react. No new packages.",
      },
      notes: {
        zh: [
          `在文件顶部声明 'use client'。导出 ${name}，为参数声明类型。`,
          implementation.react.zh,
          "仅在挂载后访问浏览器 API。卸载时取消动画，重复挂载不重复绑定事件。",
        ],
        en: [
          `Start with 'use client' and export ${name} with typed props.`,
          implementation.react.en,
          "Access browser APIs after mount. Cancel animations on cleanup and avoid duplicate handlers on remount.",
        ],
      },
    },
    vue: {
      label: "Vue 3 + Tailwind",
      context: {
        zh: "Vue 3、TypeScript 和 Tailwind CSS v4",
        en: "Vue 3, TypeScript, and Tailwind CSS v4",
      },
      files: [`${file}.vue`],
      deps: [],
      depsNote: {
        zh: "复用 Vue 和浏览器 API，不新增依赖。",
        en: "Use Vue and browser APIs without extra dependencies.",
      },
      notes: {
        zh: [
          "使用 <script setup lang='ts'> 和局部样式，在 onUnmounted 中清理。",
          implementation.vue.zh,
          "在 onMounted 后读取元素，每个实例使用独立的模板引用。",
        ],
        en: [
          "Use <script setup lang='ts'>, scoped styles, and onUnmounted for cleanup.",
          implementation.vue.en,
          "Read elements after onMounted and use template refs scoped to the component instance.",
        ],
      },
    },
    vanilla: {
      label: "Vanilla HTML/CSS/JS",
      context: { zh: "原生 HTML、CSS 和 JavaScript", en: "plain HTML, CSS, and JavaScript" },
      files: [`${slug}.js`, `${slug}.css`],
      deps: [],
      depsNote: {
        zh: "仅使用浏览器 API，无需构建。",
        en: "Use browser APIs only. No build step.",
      },
      notes: {
        zh: [
          `导出 ${init}(element, options)，返回带 destroy() 的对象以解绑事件并还原元素。`,
          implementation.vanilla.zh,
          "所有样式和查询都限定在传入元素内，多个实例互不干扰。",
        ],
        en: [
          `Export ${init}(element, options). Return an object with destroy() to unbind events and restore the element.`,
          implementation.vanilla.en,
          "Scope selectors and styles to the given element so instances stay independent.",
        ],
      },
    },
    gsap: {
      label: "React + GSAP 3",
      context: {
        zh: "React 19、TypeScript、Tailwind CSS v4 和 GSAP 3",
        en: "React 19, TypeScript, Tailwind CSS v4, and GSAP 3",
      },
      files: [`${file}.tsx`],
      deps: ["gsap@3"],
      depsNote: {
        zh: "复用项目中的 gsap@3，不新增依赖。",
        en: "Reuse gsap@3. No new packages.",
      },
      notes: {
        zh: [
          `声明 'use client'，导出 ${name}。用 gsap.context() 限定作用域，卸载时调用 revert()。`,
          implementation.gsap.zh,
          "把毫秒换算为秒。用 gsap.matchMedia() 响应减少动态效果的设置。",
        ],
        en: [
          `Start with 'use client' and export ${name}. Scope animations with gsap.context() and call revert() on unmount.`,
          implementation.gsap.en,
          "Convert milliseconds to seconds. Respond to reduced motion with gsap.matchMedia().",
        ],
      },
    },
  };
}
