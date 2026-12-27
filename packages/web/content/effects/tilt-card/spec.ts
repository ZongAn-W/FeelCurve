import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { TILT } from "./constants";

const slug = "tilt-card";

export const tiltCardSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "3D 倾斜卡片", en: "3D Tilt Card" },
  tagline: {
    zh: "移过卡片，热气球随卡面倾斜，在山谷前方移动",
    en: "Move across the card to tilt the landscape and shift the balloon in front of it",
  },
  description: {
    zh: "适用于封面和产品预览。背景和前景处在不同深度，转动卡片时能看到两层之间的位置变化。松开后卡面弹回原位。",
    en: "Give a cover or product preview depth by placing its foreground in front of the artwork. The layers shift relative to each other as the card rotates, then spring back to rest.",
  },
  stageHint: {
    zh: "移动指针、在卡面上滑动或按住方向键",
    en: "Move the pointer, slide across the card, or hold an arrow key",
  },
  tags: ["3d", "tilt", "card", "parallax", "perspective", "spring", "视差"],
  params: [
    slider("angle", "倾斜上限", "Max tilt", "°", 0, 32, 1, TILT.angle),
    slider("perspective", "透视距离", "Perspective", "px", 400, 1600, 50, TILT.perspective),
    slider("depth", "前景深度", "Foreground depth", "px", 0, 90, 2, TILT.depth),
    slider("stiffness", "弹簧刚度", "Stiffness", "", 80, 600, 10, TILT.stiffness),
    slider("damping", "阻尼", "Damping", "", 8, 50, 1, TILT.damping),
  ],
  stacks: componentStacks("TiltCard", slug, {
    react: {
      zh: "用两个 useSpring 接收归一化坐标，useTransform 映射到 rotateX 和 rotateY。",
      en: "Drive two useSpring values with normalized coordinates. Map them to rotateX and rotateY with useTransform.",
    },
    vue: {
      zh: "用模板引用测量外框，在逐帧回调中推进两轴弹簧，把角度写入卡面的样式。",
      en: "Measure a template ref and advance both springs per frame. Write the angles to the face styles.",
    },
    vanilla: {
      zh: "监听外框的指针和键盘事件。用 requestAnimationFrame 更新 CSS 旋转变量，静止时停止。",
      en: "Listen for pointer and keyboard events on the wrapper. Update CSS rotation variables with requestAnimationFrame and stop at rest.",
    },
    gsap: {
      zh: "用 gsap.ticker 推进两轴弹簧，通过 quickSetter 更新角度，清理时移除回调。",
      en: "Advance the two springs with gsap.ticker and set angles with quickSetter. Remove the ticker on cleanup.",
    },
  }),
  sourcePath: "components/effects/TiltCard.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "指针在中心静止时两轴为 0°，移到边缘不超过配置角度。",
      "卡面旋转前后，外框尺寸和位置不变。",
      "前景深度为 0 时两层同步，调高后能看出视差。",
      "指针离开、触摸取消或焦点移出后，两轴都回到 0°。",
      "按住方向键能向对应方向倾斜，松开回正。",
      "在卡面上纵向滑动仍能滚动网页。",
      "开启 prefers-reduced-motion 后卡面静止，两层保持可见。",
    ],
    en: [
      "The center settles at 0° on both axes. Neither axis exceeds the configured angle at the edges.",
      "The hit area keeps its size and position throughout rotation.",
      "Both layers move together at zero depth. Increasing depth introduces parallax.",
      "Both axes return to 0° on pointer leave, touch cancellation, or blur.",
      "Holding an arrow key tilts in that direction. Releasing it restores the card.",
      "Vertical touch gestures over the card still scroll the page.",
      "With prefers-reduced-motion enabled, the card stays still and both layers remain visible.",
    ],
  },
  previewWidth: 222,
};
