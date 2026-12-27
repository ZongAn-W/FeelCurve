import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { STEPPER } from "./constants";

const slug = "drag-stepper";

export const dragStepperSpec: EffectSpec = {
  slug,
  status: "live",
  category: "text",
  name: { zh: "拖动加减", en: "Drag Stepper" },
  tagline: {
    zh: "左右拖动数字，达到刻度后松手，数量就会减少或增加",
    en: "Drag the number left or right and release at a tick to change the quantity",
  },
  description: {
    zh: "适合调整购物车数量或预约人数。拖到刻度时把手变绿，显示松手后的数量。想保留原值，松手前把它拖回中间即可。",
    en: "Adjust a cart quantity or party size. At the threshold, the handle turns green and previews the new count. Drag back to the center before releasing to keep the original value.",
  },
  stageHint: {
    zh: "左右拖动数字，或用加减按钮和方向键调整数量",
    en: "Drag the number, use the plus and minus buttons, or press an arrow key",
  },
  tags: ["drag", "stepper", "counter", "quantity", "计数器", "步进器", "拖拽"],
  params: [
    slider("distance", "触发距离", "Drag threshold", "px", 16, 64, 4, STEPPER.distance),
    slider("returnMs", "回中时长", "Return duration", "ms", 0, 400, 20, STEPPER.returnMs),
    slider("step", "数值步长", "Step size", "", 1, 5, 1, STEPPER.step),
  ],
  stacks: componentStacks("DragStepper", slug, {
    react: {
      zh: "用受控属性 value 和 onChange 传递数量。用 ref 记录指针编号和起点，拖动时只更新预览。",
      en: "Use controlled value and onChange props. Keep the pointer ID and origin in a ref and update only the preview while dragging.",
    },
    vue: {
      zh: "用 v-model 绑定数量，用 computed 计算预览值，松手达标时才更新绑定值。",
      en: "Bind the count with v-model, compute the preview separately, and update the model only on a qualifying release.",
    },
    vanilla: {
      zh: "用实例内的变量保存指针和数量。更新文本时保留捕获指针的节点，销毁时移除失焦监听。",
      en: "Keep the pointer and count local to the instance. Preserve the capture element when updating text and remove blur listeners on teardown.",
    },
    gsap: {
      zh: "按下时停止旧的回中动画，用 quickSetter 跟随拖动，松手后用 gsap.to 回中。",
      en: "Stop any return tween on press, track the drag with quickSetter, and return to center with gsap.to on release.",
    },
  }),
  sourcePath: "components/effects/DragStepper.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "以 5 开始，向右拖到触发距离时预览增加一个步长，向左则减少。少拖 1px 松手不改数。",
      "拖回阈值内、按 Escape、失焦、收到 pointercancel 或丢失指针捕获都不改数。",
      "每次松手最多改一次，回中时可再次拖动。结果限制在 0 到 99，达到边界时禁用对应按钮。",
      "触屏横拖可改数，纵向滑动能滚动页面，操作卡片不会跳转。",
      "加减按钮支持 Enter 和空格，聚焦数字后可用方向键。读屏能获取按钮名称和已确认的数量。",
      "开启 prefers-reduced-motion 时立即回中。两种主题下从 9 变为 10 时按钮位置不变。",
      "调整触发距离、回中时长和数值步长后，预览和松手结果都使用新设置。",
    ],
    en: [
      "Start at 5. Preview one step up at the right tick and one step down at the left tick. Release 1px short to keep the count.",
      "Returning inside the threshold, Escape, blur, pointercancel, and lost capture preserve the count.",
      "Each release commits at most once. A new drag interrupts the return. Clamp to 0–99 and disable the corresponding button at each limit.",
      "Horizontal touch drags work, vertical swipes scroll the page, and using the card never opens a link.",
      "Enter and Space activate the buttons. Arrow keys adjust the focused number. Screen readers get button names and the committed count.",
      "With prefers-reduced-motion, the handle returns instantly. Changing 9 to 10 keeps both buttons in place in either theme.",
      "The preview and release behavior reflect the latest threshold, return duration, and step size.",
    ],
  },
};
