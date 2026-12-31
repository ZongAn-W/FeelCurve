import type { EffectSpec, Localized, NumberParam } from "../types";
import { pendingVerification } from "./component-stacks";
import { interactionStacks } from "./interaction-stacks";

type Interaction = Pick<
  EffectSpec,
  "slug" | "category" | "name" | "tagline" | "tags" | "description"
> & {
  component: string;
  params: [NumberParam, NumberParam, ...NumberParam[]];
  geometry: Localized;
  boundary: Localized;
  input: keyof typeof access;
};

const access = {
  repeat: {
    zh: "按住空格或回车连续累加，松开、失焦或按 Escape 都停止计时，卸载后清除定时器。",
    en: "Hold Space or Enter to repeat. Stop on release, blur, or Escape and clear the timer on unmount.",
  },
  field: {
    zh: "控件有可访问名称和清晰的焦点环，Tab 可进入和离开，键盘输入后结果同步更新。",
    en: "Name each control, show its focus ring, allow Tab to enter and leave, and update results after keyboard input.",
  },
  range: {
    zh: "滑杆有可访问名称，Tab 聚焦后用方向键微调，读屏可获取当前值。",
    en: "Name the slider, support arrow keys after Tab focus, and expose the current value to screen readers.",
  },
  scroll: {
    zh: "滚动区可用 Tab 聚焦，方向键能滚动，到达边界时允许页面继续滚动。",
    en: "Give the scroll region a name and a tab stop. Allow arrow keys to scroll and let the page scroll at either boundary.",
  },
  drag: {
    zh: "用指针捕获跟踪拖动，取消或按 Escape 时复位。按钮保留键盘操作和焦点环。",
    en: "Capture the pointer during a drag and reset on cancellation or Escape. Keep the button keyboard accessible with a visible focus ring.",
  },
  playback: {
    zh: "用带可访问名称的按钮切换播放，离开视口暂停计时，卸载时取消动画帧。",
    en: "Use a named playback button, pause the clock offscreen, and cancel the frame on unmount.",
  },
  button: {
    zh: "使用带可访问名称的原生按钮，Tab 聚焦后按 Enter 或空格可触发，焦点环清晰可见。",
    en: "Use named native buttons with visible focus. Tab to a button and activate it with Enter or Space.",
  },
};
const motion = {
  zh: "开启 prefers-reduced-motion 时跳过动画，静态画面仍能看清内容。",
  en: "With prefers-reduced-motion enabled, skip animation and keep the content readable at rest.",
};
const layout = {
  zh: "在窄屏上切换深浅主题，控件仍可辨认，页面不出现横向滚动条。",
  en: "Switch themes on a narrow screen. Controls stay legible and the page has no horizontal scrollbar.",
};

export function interactiveSpec({ component, input, geometry, boundary, ...base }: Interaction) {
  const [adjust, timing] = base.params;
  const timingRule =
    timing.key === "distance"
      ? {
          zh: "用滚动距离除以 distance 得到进度，限制在 0 到 1 之间。",
          en: "Divide scroll distance by distance and clamp progress to the range from zero to one.",
        }
      : timing.key === "period"
        ? {
            zh: "每个周期用时 period 毫秒，暂停期间不累计时间。",
            en: "Each cycle lasts period milliseconds. Exclude time spent paused.",
          }
        : {
            zh: "单次过渡用时 duration 毫秒，分段延迟单独计算。",
            en: "Use duration milliseconds per transition and account for stagger delays separately.",
          };
  const range = adjust.min + adjust.unit + " – " + adjust.max + adjust.unit;
  const bounds = {
    zh: adjust.label.zh + "取两端值（" + range + "）时，控件都能完成操作。",
    en:
      "The control works at both ends of the " +
      adjust.label.en.toLowerCase() +
      " range (" +
      range +
      ").",
  };
  const checks = [
    { zh: base.tagline.zh + "。", en: base.tagline.en + "." },
    boundary,
    bounds,
    timingRule,
    access[input],
    motion,
    layout,
  ];
  const spec: EffectSpec = {
    ...base,
    status: "live",
    sourcePath: "components/effects/" + component + ".tsx",
    verified: pendingVerification,
    stacks: interactionStacks(component, base.slug, geometry),
    stageHint: base.tagline,
    checklist: { zh: checks.map((c) => c.zh), en: checks.map((c) => c.en) },
  };
  return {
    spec,
    instructions: { geometry, behavior: [timingRule, access[input], motion], avoid: boundary },
  };
}
