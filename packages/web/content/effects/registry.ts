import { cartUpdates } from "./cart-updates";
import { colorFan } from "./color-fan";
import { hueWheel } from "./hue-wheel";
import { rgbMixer } from "./rgb-mixer";
import { imageMagnifier } from "./image-magnifier";
import { moodSlider } from "./mood-slider";
import { monthPicker } from "./month-picker";
import { springCheckbox } from "./spring-checkbox";
import { ringTimer } from "./ring-timer";
import { pullCordSwitch } from "./pull-cord-switch";
import { verificationCodeInput } from "./verification-code-input";
import { holographicCard } from "./holographic-card";
import { trendInspector } from "./trend-inspector";
import { characterCounter } from "./character-counter";
import { expandableStatusPill } from "./expandable-status-pill";
import { imageComparison } from "./image-comparison";
import { radialMenu } from "./radial-menu";
import { expandableCard } from "./expandable-card";
import { directionalReveal } from "./directional-reveal";
import { expandingSearch } from "./expanding-search";
import { scrollTextReveal } from "./scroll-text-reveal";
import { scrollCardStack } from "./scroll-card-stack";
import { scrollParallax } from "./scroll-parallax";
import { scrollImageZoom } from "./scroll-image-zoom";
import { autoHideNav } from "./auto-hide-nav";
import { animatedNumber } from "./animated-number";
import { digitRoller } from "./digit-roller";
import { dockMagnification } from "./dock-magnification";
import { elasticSlider } from "./elastic-slider";
import { pullToRefresh } from "./pull-to-refresh";
import { magneticKnob } from "./magnetic-knob";
import { rangeSlider } from "./range-slider";
import { dragStepper } from "./drag-stepper";
import { holdToDelete } from "./hold-to-delete";
import { jellyToggle } from "./jelly-toggle";
import { likeBurst } from "./like-burst";
import { liquidGlassButton } from "./liquid-glass-button";
import { magneticButton } from "./magnetic-button";
import { modalEntrance } from "./modal-entrance";
import { navIndicator } from "./nav-indicator";
import { promptModules } from "./prompt-modules";
import { assertEffectRegistries } from "./registry-check";
import { skeletonShimmer } from "./skeleton-shimmer";
import { spotlightCard } from "./spotlight-card";
import { staggerList } from "./stagger-list";
import { staggeredText } from "./staggered-text";
import { submitButton } from "./submit-button";
import { swipeStack } from "./swipe-stack";
import { textScramble } from "./text-scramble";
import { themeReveal } from "./theme-reveal";
import { tiltCard } from "./tilt-card";
import { toastExit } from "./toast-exit";
import type { EffectModule } from "./types";

export const effectModules: EffectModule[] = [
  magneticButton,
  spotlightCard,
  staggeredText,
  liquidGlassButton,
  submitButton,
  jellyToggle,
  holdToDelete,
  animatedNumber,
  digitRoller,
  skeletonShimmer,
  staggerList,
  toastExit,
  navIndicator,
  modalEntrance,
  themeReveal,
  tiltCard,
  dockMagnification,
  textScramble,
  likeBurst,
  swipeStack,
  scrollTextReveal,
  scrollCardStack,
  scrollParallax,
  scrollImageZoom,
  autoHideNav,
  dragStepper,
  elasticSlider,
  pullToRefresh,
  magneticKnob,
  rangeSlider,
  cartUpdates,
  colorFan,
  hueWheel,
  rgbMixer,
  imageMagnifier,
  moodSlider,
  monthPicker,
  springCheckbox,
  ringTimer,
  pullCordSwitch,
  verificationCodeInput,
  holographicCard,
  trendInspector,
  characterCounter,
  expandableStatusPill,
  imageComparison,
  radialMenu,
  expandableCard,
  directionalReveal,
  expandingSearch,
];

// Fail at import time (dev and production build) if the two lists drift.
assertEffectRegistries(effectModules, promptModules);

export const liveModules = effectModules.filter(
  (module) => module.spec.status === "live",
);

export function getEffectModule(slug: string): EffectModule | undefined {
  return effectModules.find((module) => module.spec.slug === slug);
}
