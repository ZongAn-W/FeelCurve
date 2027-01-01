import React from "react";
import * as jsx from "react/jsx-runtime";
import * as motion from "motion/react";
import * as dom from "react-dom";
import * as client from "react-dom/client";

globalThis.FC = {
  react: React,
  "react/jsx-runtime": jsx,
  "react-dom": dom,
  "react-dom/client": client,
  "motion/react": motion,
};
const root = document.getElementById("demo");
const media = matchMedia("(prefers-reduced-motion: reduce)");
let last, reactRoot, instance, controller, replay;
const paused = new Set();
function dispose() {
  controller?.abort();
  if (typeof instance === "function") instance();
  else instance?.dispose?.();
  instance = undefined;
  controller = undefined;
  root.replaceChildren();
}
function draw() {
  if (!last) return;
  const visible = !document.hidden && last.preview?.visible !== false;
  const state = {
    ...last,
    visible,
    reducedMotion: media.matches,
    width: innerWidth,
    height: innerHeight,
    pixelRatio: devicePixelRatio,
    replay: last.preview?.replay ?? 0,
  };
  document.documentElement.dataset.stageTheme = state.stageTheme;
  root.style.colorScheme = state.stageTheme;
  const module = globalThis.Effect;
  if (module.runtime === "dom") {
    if (!controller || replay !== state.resetKey || typeof instance?.update !== "function") {
      dispose();
      controller = new AbortController();
      instance = module.default(root, state, { signal: controller.signal });
    } else instance.update(state);
    replay = state.resetKey;
  } else {
    reactRoot ??= client.createRoot(root);
    reactRoot.render(React.createElement(module.default, { ...state, key: state.resetKey }));
  }
  if (!visible) {
    for (const animation of document.getAnimations()) {
      if (animation.playState === "running") {
        animation.pause();
        paused.add(animation);
      }
    }
  } else {
    for (const animation of paused) if (animation.playState === "paused") animation.play();
    paused.clear();
  }
}
globalThis.renderDemo = (props) => {
  last = props;
  draw();
};
media.addEventListener("change", draw);
window.addEventListener("resize", draw);
document.addEventListener("visibilitychange", draw);
window.addEventListener("pagehide", (e) => {
  if (e.persisted) return;
  last = undefined;
  if (reactRoot) reactRoot.unmount();
  else dispose();
});
