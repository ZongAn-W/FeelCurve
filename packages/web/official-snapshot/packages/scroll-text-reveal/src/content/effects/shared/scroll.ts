import { componentStacks } from "./component-stacks";

export const sceneLabels = { zh: "滚动试试", en: "Scroll to try" };
export const scrollHint = {
  zh: "在画面内上下滚动，或聚焦后按上下方向键",
  en: "Scroll inside the preview or focus it and press Up or Down",
};

export const scrollBounds = {
  zh: "使用有名称、可聚焦的原生纵向滚动区。支持触摸和方向键，滚到边界后让页面继续滚动。",
  en: "Use a labeled, focusable native scroll region. Support touch and arrow keys, and allow page scrolling at either edge.",
};

export const progressRule = {
  zh: "用 sticky 固定画面，在下方留出 distance 像素的滚动距离。p = clamp(scrollTop / distance, 0, 1)，按当前位置计算，反向滚动时沿原路返回。",
  en: "Pin the scene with sticky positioning and add distance pixels of scroll space below it. Compute p = clamp(scrollTop / distance, 0, 1) from the current position so scrolling back retraces the same path.",
};

export function scrollStacks(name: string, slug: string) {
  return componentStacks(name, slug, {
    react: {
      zh: "用 ref 定位滚动容器，onScroll 读取 currentTarget.scrollTop。用 MotionValue 派生样式，响应减少动态效果设置。",
      en: "Use a container ref, read currentTarget.scrollTop in onScroll, and derive styles from MotionValues. Honor reduced motion.",
    },
    vue: {
      zh: "在滚动容器上使用 @scroll.passive，用 ref 保存滚动位置，computed 推导样式。",
      en: "Use @scroll.passive on the container, store the offset in a ref, and derive styles with computed.",
    },
    vanilla: {
      zh: "监听容器的 scroll 事件，按 scrollTop 更新局部样式。用 matchMedia 监听减少动态效果设置，销毁时解绑。",
      en: "Listen for scroll on the container and update local styles from scrollTop. Observe reduced motion with matchMedia and unsubscribe on destroy.",
    },
    gsap: {
      zh: "监听滚动容器，按 scrollTop 计算目标值，用 gsap.quickSetter 更新样式，卸载时移除监听。",
      en: "Read scrollTop on container scroll and update styles with gsap.quickSetter. Remove the listener on cleanup.",
    },
  });
}
