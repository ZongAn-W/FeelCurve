import { assembleUniversal } from "../shared/universal-prompt";
import type { Locale } from "@/lib/i18n";
import {
  assembleCompact,
  assembleFull,
  assembleRetrofit,
  filesLine,
  outputLines,
} from "../shared/prompt";
import {
  formatNumber,
  readBool,
  readNumber,
  type Params,
  type PromptArgs,
  type PromptStack,
  type Stack,
} from "../types";
import { GLASS as C, liquidGlassButtonSpec as spec } from "./spec";

const n = (value: number) => formatNumber(value, 3);

type GlassValues = {
  blur: number;
  tint: number;
  bounce: number;
  highlight: boolean;
};

function readValues(params: Params): GlassValues {
  return {
    blur: readNumber(params, "blur", C.defaults.blur),
    tint: readNumber(params, "tint", C.defaults.tint),
    bounce: readNumber(params, "bounce", C.defaults.bounce),
    highlight: readBool(params, "highlight", C.defaults.highlight),
  };
}

function releaseDamping(bounce: number): number {
  return C.spring.releaseDampingBase - bounce * C.spring.releaseDampingBounce;
}

function specLines(p: GlassValues, lang: Locale): string[] {
  const damping = releaseDamping(p.bounce);
  const tintMid = p.tint * 0.45;
  const tintEnd = p.tint * 0.75;

  if (lang === "en") {
    return [
      `- Button: ${C.button.width}px × ${C.button.height}px (max-width 100%), border-radius ${C.button.radius}px, padding 0 ${C.button.paddingX}px, transparent background, no border on the button element itself. It is one glass capsule.`,
      `- Glass face: a single absolutely positioned layer, inset 0, border-radius inherit, overflow hidden, border ${C.rim.width}px solid ${C.rim.color}; \`backdrop-filter: blur(${n(p.blur)}px) saturate(${C.backdrop.saturate}) brightness(${C.backdrop.brightness})\` plus \`-webkit-backdrop-filter\` with the same value. It is the only glass layer: nothing sits underneath as a base, ledge or second pane.`,
      `- Tint over the blurred backdrop: \`linear-gradient(155deg, rgba(255,255,255,${n(p.tint)}) 0%, rgba(255,255,255,${n(tintMid)}) 52%, rgba(255,255,255,${n(tintEnd)}) 100%)\`. The face must stay translucent — the aurora behind it has to be recognizable.`,
      `- Rim light and soft lift: \`box-shadow: inset 0 1px 0 ${C.rim.highlight}, inset 0 -1px 0 rgba(255,255,255,0.16), inset 0 0 22px rgba(255,255,255,0.06), 0 14px 28px -10px rgba(3,7,18,0.45), 0 3px 8px -2px rgba(3,7,18,0.2)\`. The outer shadows only lift the capsule; do not draw a bottom lip, base or stacked layer.`,
      `- Top gloss: an absolute inset-0 layer, clipped by the face and kept under the content, with \`linear-gradient(180deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.06) 38%, rgba(255,255,255,0) 62%), linear-gradient(112deg, rgba(255,255,255,0) 26%, rgba(255,255,255,0.14) 39%, rgba(255,255,255,0) 51%)\` at opacity 0.75.`,
      `- Press transform: the whole button scales \`scaleX = 1 + ${C.squash.x}p\`, \`scaleY = 1 - ${C.squash.y}p\` around transform-origin 50% 70%. p is the 0→1 press amount. The squash comes only from this transform: no separate layer moves and no element is added.`,
      `- Springs: press-in uses stiffness ${C.spring.pressStiffness}, damping ${C.spring.pressDamping}, mass ${C.spring.mass}; release uses stiffness ${C.spring.releaseStiffness}, damping ${n(damping)}, mass ${C.spring.mass}. Release must overshoot rest once.`,
      `- Hover: lift the whole button ${C.hover.lift}px and scale toward ${C.hover.scale} (multiply with the press scale when both are active); the trailing arrow chip shifts ${C.hover.arrowShift}px to the right and its opacity rises from 0.78 to 1. No bounce while hovering.`,
      p.highlight
        ? `- Sheen: \`radial-gradient(${C.sheen.size}px circle at var(--mx) var(--my), ${C.sheen.color}, transparent 62%)\`, \`mix-blend-mode: screen\`, opacity 0 at rest and up to ${C.sheen.opacity} while the pointer is inside. Track the pointer by writing \`--mx\` / \`--my\` percentages on the button.`
        : "- Sheen: disabled for this variant. Do not draw a pointer-following specular highlight; only the fixed top gloss above remains.",
      `- Content row: full width, gap 12px, padding 0 ${C.button.paddingX}px, vertically centered and clipped by the face. Icon: a ${C.icon.size}px disc (radius ${C.icon.radius}px, 1px solid rgba(255,255,255,0.34)), background \`linear-gradient(160deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.10) 100%)\`, inset top highlight rgba(255,255,255,0.62); inside is a ${C.icon.glyph}px white message glyph (rounded chat bubble with three soft dark dots). No unread dot or green badge. Title: ${C.label.size}px / ${C.label.weight} / ${C.label.lineHeight}, letter-spacing ${C.label.tracking}, white, text-shadow \`0 1px 2px rgba(6,10,22,0.32)\`. Subtitle: ${C.label.subSize}px / ${C.label.subWeight}, color ${C.label.subColor}, text-shadow \`0 1px 2px rgba(6,10,22,0.26)\`. Both truncate. Trailing arrow chip: ${C.arrow.size}px circle (radius ${C.arrow.radius}px), background rgba(255,255,255,0.14), inset highlight rgba(255,255,255,0.4) with a 1px inset hairline rgba(255,255,255,0.12); inside a ${C.arrow.glyph}px chevron, stroke rgba(255,255,255,0.95), stroke-width 1.8, round caps and joins. Both discs sit inside the face.`,
      "- Paint only: transform, opacity and backdrop-filter. Nothing in the component may be opaque enough to hide the aurora behind it.",
    ];
  }

  return [
    `- 按钮：${C.button.width}px × ${C.button.height}px（最大宽度 100%），圆角 ${C.button.radius}px，内边距 0 ${C.button.paddingX}px，背景透明，按钮元素本身不加边框。整个按钮就是一枚玻璃胶囊。`,
    `- 玻璃面层：绝对定位的单层，inset 0，继承圆角，\`overflow: hidden\`，边框 ${C.rim.width}px 实线 ${C.rim.color}；\`backdrop-filter: blur(${n(p.blur)}px) saturate(${C.backdrop.saturate}) brightness(${C.backdrop.brightness})\`，同时写 \`-webkit-backdrop-filter\`。它是唯一的一层玻璃：下面不再垫底托、底边或第二层面板。`,
    `- 模糊层之上的着色：\`linear-gradient(155deg, rgba(255,255,255,${n(p.tint)}) 0%, rgba(255,255,255,${n(tintMid)}) 52%, rgba(255,255,255,${n(tintEnd)}) 100%)\`。面层必须保持半透明，底下的极光要能辨认。`,
    `- 边缘高光与轻柔托起：\`box-shadow: inset 0 1px 0 ${C.rim.highlight}, inset 0 -1px 0 rgba(255,255,255,0.16), inset 0 0 22px rgba(255,255,255,0.06), 0 14px 28px -10px rgba(3,7,18,0.45), 0 3px 8px -2px rgba(3,7,18,0.2)\`。外阴影只负责把胶囊轻轻托起，不要画底边、底托或堆叠层。`,
    `- 顶部光泽：inset 0 的绝对定位层，被面层裁切并压在内容下方，\`linear-gradient(180deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.06) 38%, rgba(255,255,255,0) 62%), linear-gradient(112deg, rgba(255,255,255,0) 26%, rgba(255,255,255,0.14) 39%, rgba(255,255,255,0) 51%)\`，透明度 0.75。`,
    `- 按下形变：整个按钮围绕 transform-origin 50% 70% 缩放 \`scaleX = 1 + ${C.squash.x}p\`、\`scaleY = 1 - ${C.squash.y}p\`。p 是 0→1 的按下量。压扁只来自这一次 transform：没有单独的层在位移，也不要增加任何元素。`,
    `- 弹簧：按下用刚度 ${C.spring.pressStiffness}、阻尼 ${C.spring.pressDamping}、质量 ${C.spring.mass}；松手用刚度 ${C.spring.releaseStiffness}、阻尼 ${n(damping)}、质量 ${C.spring.mass}。松手必须过冲一次再回到静止。`,
    `- 悬停：整个按钮上浮 ${C.hover.lift}px、缩放到 ${C.hover.scale}（与按下缩放同时生效时相乘）；末尾箭头圆盘向右移 ${C.hover.arrowShift}px，透明度从 0.78 升到 1。悬停过程中不产生回弹。`,
    p.highlight
      ? `- 指针高光：\`radial-gradient(${C.sheen.size}px circle at var(--mx) var(--my), ${C.sheen.color}, transparent 62%)\`，\`mix-blend-mode: screen\`，静止时透明度 0，指针进入后最高 ${C.sheen.opacity}。在按钮上写 \`--mx\` / \`--my\` 百分比来跟随指针。`
      : "- 指针高光：当前变体关闭。不要绘制跟随指针的高光，只保留上面的固定顶部光泽。",
    `- 内容行：占满宽度，间距 12px，左右内边距 0 ${C.button.paddingX}px，垂直居中并被面层裁切。图标：一个 ${C.icon.size}px 的圆盘（圆角 ${C.icon.radius}px，1px 实线 rgba(255,255,255,0.34)），背景 \`linear-gradient(160deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.10) 100%)\`，顶部内高光 rgba(255,255,255,0.62)；里面是 ${C.icon.glyph}px 的白色消息气泡（圆润气泡加三个柔和的深色圆点）。不要未读圆点或绿色徽标。标题：${C.label.size}px / ${C.label.weight} / ${C.label.lineHeight}，字距 ${C.label.tracking}，白色，文字阴影 \`0 1px 2px rgba(6,10,22,0.32)\`。副标题：${C.label.subSize}px / ${C.label.subWeight}，颜色 ${C.label.subColor}，文字阴影 \`0 1px 2px rgba(6,10,22,0.26)\`。两行都截断省略。末尾箭头圆盘：${C.arrow.size}px 圆形（圆角 ${C.arrow.radius}px），背景 rgba(255,255,255,0.14)，内高光 rgba(255,255,255,0.4) 与 1px 内描线 rgba(255,255,255,0.12)；里面是 ${C.arrow.glyph}px 的箭头，描边 rgba(255,255,255,0.95)，线宽 1.8，圆头圆角。两个圆盘都在玻璃面层内部。`,
    "- 只允许绘制 transform、opacity 与 backdrop-filter；组件里任何一层都不能不透明到遮住背后的极光。",
  ];
}

function behaviorLines(
  stack: PromptStack,
  lang: Locale,
  highlight: boolean,
): string[] {
  const en: string[] = [
    "- The component is transparent by design: it must sit directly on the host page's aurora gradient and reveal it through the glass.",
    "- pointerdown (primary button only): start the press spring toward 1. pointerup, pointercancel and pointerleave all release it toward 0 exactly once; releasing twice must not queue animations.",
    "- Keyboard: Space presses on keydown and releases on keyup without preventing the native click; Enter clicks natively; the button is a real `<button type=\"button\">` with a visible focus-visible ring.",
    highlight
      ? "- Touch: the same squash and release; the sheen follows the touch point but there is no hover lift or arrow shift."
      : "- Touch: the same squash and release; there is no hover lift, arrow shift or sheen.",
    highlight
      ? "- Moving the pointer inside updates `--mx` / `--my` and the sheen; leaving fades the sheen out and returns the lift and arrow to rest."
      : "- Pointer movement does not draw a sheen; leaving still returns the lift and arrow to rest.",
    "- `prefers-reduced-motion: reduce`: no squash, no lift, no sheen tracking; the button renders at rest and click still fires.",
  ];
  const zh: string[] = [
    "- 组件本身就应该是透明的：它直接放在宿主页面的极光渐变背景上，并让背景透过玻璃被看见。",
    "- pointerdown（仅主键）：按下弹簧朝 1 走。pointerup、pointercancel、pointerleave 都只释放一次回到 0；重复释放不能堆积动画。",
    "- 键盘：空格 keydown 按下、keyup 释放，不要阻止原生 click；Enter 走原生 click；必须是真实的 `<button type=\"button\">`，并保留可见的 focus-visible 描边。",
    highlight
      ? "- 触屏：同样的压扁与回弹；高光跟随触点，但不做悬停上浮和箭头位移。"
      : "- 触屏：同样的压扁与回弹；不做悬停上浮、箭头位移和高光。",
    highlight
      ? "- 指针在按钮内移动时更新 `--mx` / `--my` 与高光；离开时高光淡出、上浮与箭头回到静止。"
      : "- 指针移动不绘制高光；离开时上浮与箭头仍回到静止。",
    "- `prefers-reduced-motion: reduce`：不压扁、不上浮、不追踪高光；按钮保持静止但仍能触发 click。",
  ];
  const cleanup =
    stack === "auto"
      ? lang === "en"
        ? "- Use the detected host lifecycle to remove listeners, cancel frames and springs, and restore temporary transforms and custom properties; do not add document/window listeners or update state after teardown."
        : "- 按识别出的宿主生命周期移除监听、取消动画帧与弹簧、还原临时 transform 和自定义属性；不要新增 document/window 监听，销毁后不要更新状态。"
      : stack === "vanilla"
      ? lang === "en"
        ? "- `destroy()` must remove every listener (none on document/window), cancel the frame and reset the inline transform / custom properties."
        : "- `destroy()` 必须移除所有监听（不要有 document / window 级监听）、取消动画帧，并还原行内 transform 与自定义属性。"
      : stack === "vue"
        ? lang === "en"
          ? "- Clean up in `onUnmounted`: remove listeners (none on document/window) and cancel the frame."
          : "- 在 `onUnmounted` 中移除监听（不要有 document / window 级监听）并取消动画帧。"
        : lang === "en"
          ? "- Clean up animations and listeners on unmount (none on document/window); no state updates after unmount."
          : "- 卸载时清理动画与监听（不要有 document / window 级监听）；不要在卸载后更新状态。";
  return lang === "en" ? [...en, cleanup] : [...zh, cleanup];
}

function forbiddenLines(stack: PromptStack, lang: Locale): string[] {
  const stackExtra =
    stack === "auto"
      ? lang === "en"
        ? "- Reuse the detected project capabilities or native browser APIs; do not assume or add a framework, styling system or animation dependency."
        : "- 复用识别出的项目能力或原生浏览器 API；不要假设或新增框架、样式系统或动画依赖。"
      : stack === "vanilla"
      ? lang === "en"
        ? "- Do not introduce a framework, a build step or an animation library."
        : "- 不要引入框架、构建步骤或动画库。"
      : stack === "vue"
        ? lang === "en"
          ? "- Do not use VueUse or any other helper library."
          : "- 不要使用 VueUse 或任何其他工具库。"
        : stack === "gsap"
          ? lang === "en"
            ? "- Do not use Motion / Framer Motion."
            : "- 不要用 Motion / Framer Motion。"
          : lang === "en"
            ? "- Do not use any animation library other than Motion, and do not reach for GSAP."
            : "- 除 Motion 外不要引入任何动画库，更不要用 GSAP。";

  if (lang === "en") {
    return [
      "- Do not put an opaque background, a solid gradient endpoint or `background: white` on the button or the glass face.",
      "- Do not fake the blur with a canvas, an SVG filter or a duplicated wallpaper image; use `backdrop-filter`.",
      "- Do not animate width, height, margin, padding, top or left; the squash must come only from `transform: scaleX / scaleY`. Do not add a second glass layer, bottom lip, base, or a separate layer that moves on press.",
      "- Do not build a wallpaper, backdrop picker, demo shell or page around the component.",
      "- Do not add an unread dot, badge, green accent or extra decorative icon.",
      "- No TODOs, no `// rest of the code`, no `any`, no console.log, no commented-out experiments.",
      stack === "auto"
        ? "- Do not modify project configuration, global styles or any file outside the minimal change scope determined from the actual project."
        : "- Do not touch global CSS, the Tailwind config or any file other than the one(s) listed above.",
      stackExtra,
    ];
  }
  return [
    "- 不要在按钮或玻璃面层上写不透明背景、实色渐变终点或 `background: white`。",
    "- 不要用 canvas、SVG 滤镜或复制一张壁纸来伪造模糊；必须用 `backdrop-filter`。",
    "- 不要动画 width / height / margin / padding / top / left；压扁只能来自 `transform: scaleX / scaleY`。不要增加第二层玻璃、底边、底托，或另建一层在按下时单独位移。",
    "- 不要在组件外面额外做壁纸、底纹选择器、演示壳或页面。",
    "- 不要加未读圆点、徽标、绿色点缀或额外的装饰图标。",
    "- 不要留 TODO、不要写 `// 其余代码`、不要用 `any`、不要 console.log、不要留注释掉的实验代码。",
    stack === "auto"
      ? "- 不要修改项目配置、全局样式或实际项目确定的最小改动范围之外的文件。"
      : "- 不要改动全局 CSS、Tailwind 配置或上面文件之外的任何文件。",
    stackExtra,
  ];
}

function compactRules(stack: Stack, lang: Locale, highlight: boolean): string[] {
  const en = [
    "- A transparent single-layer glass capsule over the host's aurora gradient; the gradient must stay recognizable through the face; real `backdrop-filter`, not a fake blur.",
    "- Squash only through transform `scaleX = 1 + 0.05p`, `scaleY = 1 - 0.14p` on one capsule; press spring 640 / 34, release spring 460 / the computed damping with one overshoot.",
    highlight
      ? "- Pointer sheen through CSS vars; the trailing arrow chip shifts 2px and brightens on hover; pointerleave/release always returns to rest; keyboard Space/Enter work; reduced motion disables squash, lift and sheen."
      : "- Pointer sheen is off for this variant; the trailing arrow chip still shifts 2px and brightens on hover; pointerleave/release always returns to rest; keyboard Space/Enter work; reduced motion disables squash and lift.",
    stack === "vanilla"
      ? "- Zero dependencies; rAF spring in `liquid-glass-button.js`; one `.lg-face` layer only; `destroy()` resets everything."
      : stack === "gsap"
        ? "- Use a GSAP timeline plus `elastic.out(1, 0.4)` on release; `quickTo` for hover lift and arrow shift."
        : stack === "vue"
          ? "- `<script setup>` + rAF spring; clean up in `onUnmounted`."
          : "- Motion only (`motion/react`); no other animation library.",
    "- Only transform / opacity / backdrop-filter; no layout animation; no extra layers or dependencies; no `any`, no TODOs; do not modify other files.",
  ];
  const zh = [
    "- 透明单层玻璃胶囊直接放在宿主的极光渐变背景上；渐变要能透过玻璃辨认；模糊必须用面层的 `backdrop-filter`，不能伪造。",
    "- 只在同一枚胶囊上用 transform 压扁：`scaleX = 1 + 0.05p`、`scaleY = 1 - 0.14p`；按下弹簧 640 / 34，松手弹簧 460 / 计算出的阻尼，过冲一次。",
    highlight
      ? "- 指针高光走 CSS 变量；末尾箭头圆盘悬停时右移 2px 并变亮；离开或松手必定回到静止；键盘空格 / Enter 可用；reduced-motion 下取消压扁、上浮与高光。"
      : "- 当前变体关闭指针高光；末尾箭头圆盘悬停时仍右移 2px 并变亮；离开或松手必定回到静止；键盘空格 / Enter 可用；reduced-motion 下取消压扁与上浮。",
    stack === "vanilla"
      ? "- 零依赖；`liquid-glass-button.js` 里用 rAF 弹簧；只保留一层 `.lg-face`；`destroy()` 还原所有状态。"
      : stack === "gsap"
        ? "- 用 GSAP timeline，松手用 `elastic.out(1, 0.4)`；悬停上浮与箭头右移用 `quickTo`。"
        : stack === "vue"
          ? "- `<script setup>` + rAF 弹簧；在 `onUnmounted` 清理。"
          : "- 只用 Motion（`motion/react`），不要引入其他动画库。",
    "- 只动 transform / opacity / backdrop-filter；不要动画布局；不要增加额外层或依赖；不要 `any`、不要 TODO；不要改其他文件。",
  ];
  return lang === "en" ? en : zh;
}

export function buildLiquidGlassPrompt({
  params,
  stack,
  variant,
  lang,
  existingSource = "",
}: PromptArgs): string {
  const p = readValues(params);
  if (stack === "auto") {
    return assembleUniversal({
      effect: spec,
      params,
      lang,
      variant,
      spec: specLines(p, lang),
      behavior: behaviorLines("auto", lang, p.highlight),
      forbidden: forbiddenLines("auto", lang),
      existingSource,
    });
  }
  const stackSpec = spec.stacks[stack];
  const context = stackSpec.context[lang];
  const depsLine =
    lang === "en"
      ? `- Dependencies: ${stackSpec.depsNote.en}`
      : `- 依赖：${stackSpec.depsNote.zh}`;

  const task =
    lang === "en"
      ? `Build a liquid-glass message button for a dark aurora backdrop: ${n(p.blur)}px of backdrop blur with saturate ${C.backdrop.saturate} and brightness ${C.backdrop.brightness} keeps the aurora visible through the glass, a ${n(p.tint)} white tint frosts the face, and a 1px specular rim wraps a single clean capsule with no stacked edge or base beneath it. Pressing squashes the capsule; releasing springs back with a single jelly overshoot (bounce ${n(p.bounce)}).`
      : `实现一个用于深色极光背景的液态玻璃消息按钮：${n(p.blur)}px 的背板模糊配合 saturate ${C.backdrop.saturate}、brightness ${C.backdrop.brightness}，让极光透过玻璃仍然可见；${n(p.tint)} 的白色着色给玻璃面一层薄霜，1px 高光边包住干净的单层胶囊，下方没有堆叠的底边或底托。按下时胶囊被轻轻压扁，松手后过冲回弹一次，像果冻一样（回弹 ${n(p.bounce)}）。`;

  if (variant === "compact") {
    return assembleCompact({
      lang,
      intro:
        lang === "en"
          ? `Implement a liquid-glass button inside an existing project: ${context}.`
          : `在现有项目里实现液态玻璃按钮：${context}。`,
      contract: [filesLine(stackSpec.files, lang), depsLine],
      spec: specLines(p, lang),
      rules: compactRules(stack, lang, p.highlight),
      output: outputLines(stackSpec.files, "compact", 7, lang),
    });
  }

  if (variant === "retrofit") {
    const codeFence = stack === "vanilla" ? "js" : stack === "vue" ? "vue" : "tsx";
    return assembleRetrofit({
      lang,
      context,
      task,
      depsLine,
      spec: specLines(p, lang),
      behavior: behaviorLines(stack, lang, p.highlight),
      forbidden: forbiddenLines(stack, lang),
      acceptance: spec.checklist[lang],
      output: outputLines(stackSpec.files, "retrofit", 7, lang),
      codeFence,
      existingSource,
    });
  }

  return assembleFull({
    lang,
    context,
    task,
    contract: [
      filesLine(stackSpec.files, lang),
      depsLine,
      lang === "en"
        ? "- Do not modify package.json, global CSS, the Tailwind config or any other existing file."
        : "- 不要修改 package.json、全局 CSS、Tailwind 配置或任何其他已有文件。",
    ],
    implementation: stackSpec.notes[lang].map((note) => `- ${note}`),
    spec: specLines(p, lang),
    behavior: behaviorLines(stack, lang, p.highlight),
    forbidden: forbiddenLines(stack, lang),
    acceptance: spec.checklist[lang],
    output: outputLines(stackSpec.files, "full", 7, lang),
  });
}
