import { buildScrollTextRevealPrompt } from "./scroll-text-reveal/prompt";
import { scrollTextRevealSpec } from "./scroll-text-reveal/spec";
import { buildScrollCardStackPrompt } from "./scroll-card-stack/prompt";
import { scrollCardStackSpec } from "./scroll-card-stack/spec";
import { buildScrollParallaxPrompt } from "./scroll-parallax/prompt";
import { scrollParallaxSpec } from "./scroll-parallax/spec";
import { buildScrollImageZoomPrompt } from "./scroll-image-zoom/prompt";
import { scrollImageZoomSpec } from "./scroll-image-zoom/spec";
import { buildAutoHideNavPrompt } from "./auto-hide-nav/prompt";
import { autoHideNavSpec } from "./auto-hide-nav/spec";
import { buildAnimatedNumberPrompt } from "./animated-number/prompt";
import { animatedNumberSpec } from "./animated-number/spec";
import { buildDigitRollerPrompt } from "./digit-roller/prompt";
import { digitRollerSpec } from "./digit-roller/spec";
import { buildDockMagnificationPrompt } from "./dock-magnification/prompt";
import { dockMagnificationSpec } from "./dock-magnification/spec";
import { buildElasticSliderPrompt } from "./elastic-slider/prompt";
import { elasticSliderSpec } from "./elastic-slider/spec";
import { buildPullToRefreshPrompt } from "./pull-to-refresh/prompt";
import { pullToRefreshSpec } from "./pull-to-refresh/spec";
import { buildMagneticKnobPrompt } from "./magnetic-knob/prompt";
import { magneticKnobSpec } from "./magnetic-knob/spec";
import { buildRangeSliderPrompt } from "./range-slider/prompt";
import { rangeSliderSpec } from "./range-slider/spec";
import { buildDragStepperPrompt } from "./drag-stepper/prompt";
import { dragStepperSpec } from "./drag-stepper/spec";
import { buildHoldToDeletePrompt } from "./hold-to-delete/prompt";
import { holdToDeleteSpec } from "./hold-to-delete/spec";
import { buildJellyTogglePrompt } from "./jelly-toggle/prompt";
import { jellyToggleSpec } from "./jelly-toggle/spec";
import { buildLikeBurstPrompt } from "./like-burst/prompt";
import { likeBurstSpec } from "./like-burst/spec";
import { buildLiquidGlassPrompt } from "./liquid-glass-button/prompt";
import { liquidGlassButtonSpec } from "./liquid-glass-button/spec";
import { buildMagneticPrompt } from "./magnetic-button/prompt";
import { magneticButtonSpec } from "./magnetic-button/spec";
import { buildModalEntrancePrompt } from "./modal-entrance/prompt";
import { modalEntranceSpec } from "./modal-entrance/spec";
import { buildNavIndicatorPrompt } from "./nav-indicator/prompt";
import { navIndicatorSpec } from "./nav-indicator/spec";
import { buildSkeletonShimmerPrompt } from "./skeleton-shimmer/prompt";
import { skeletonShimmerSpec } from "./skeleton-shimmer/spec";
import { buildSpotlightPrompt } from "./spotlight-card/prompt";
import { spotlightCardSpec } from "./spotlight-card/spec";
import { buildStaggerPrompt } from "./stagger-list/prompt";
import { staggerListSpec } from "./stagger-list/spec";
import { buildStaggeredPrompt } from "./staggered-text/prompt";
import { staggeredTextSpec } from "./staggered-text/spec";
import { buildSubmitButtonPrompt } from "./submit-button/prompt";
import { submitButtonSpec } from "./submit-button/spec";
import { buildSwipeStackPrompt } from "./swipe-stack/prompt";
import { swipeStackSpec } from "./swipe-stack/spec";
import { buildTextScramblePrompt } from "./text-scramble/prompt";
import { textScrambleSpec } from "./text-scramble/spec";
import { buildThemeRevealPrompt } from "./theme-reveal/prompt";
import { themeRevealSpec } from "./theme-reveal/spec";
import { buildTiltCardPrompt } from "./tilt-card/prompt";
import { tiltCardSpec } from "./tilt-card/spec";
import { buildToastPrompt } from "./toast-exit/prompt";
import { toastExitSpec } from "./toast-exit/spec";
import type { EffectSpec, PromptArgs } from "./types";

export type PromptModule = {
  spec: EffectSpec;
  buildPrompt: (args: PromptArgs) => string;
};

/**
 * Node-safe list of effects (spec + prompt builder only).
 * `registry.ts` adds the React demo components on top; this one can be
 * imported by scripts (tsx) without touching the DOM.
 */
export const promptModules: PromptModule[] = [
  { spec: magneticButtonSpec, buildPrompt: buildMagneticPrompt },
  { spec: spotlightCardSpec, buildPrompt: buildSpotlightPrompt },
  { spec: staggeredTextSpec, buildPrompt: buildStaggeredPrompt },
  { spec: liquidGlassButtonSpec, buildPrompt: buildLiquidGlassPrompt },
  { spec: submitButtonSpec, buildPrompt: buildSubmitButtonPrompt },
  { spec: jellyToggleSpec, buildPrompt: buildJellyTogglePrompt },
  { spec: holdToDeleteSpec, buildPrompt: buildHoldToDeletePrompt },
  { spec: animatedNumberSpec, buildPrompt: buildAnimatedNumberPrompt },
  { spec: digitRollerSpec, buildPrompt: buildDigitRollerPrompt },
  { spec: skeletonShimmerSpec, buildPrompt: buildSkeletonShimmerPrompt },
  { spec: staggerListSpec, buildPrompt: buildStaggerPrompt },
  { spec: toastExitSpec, buildPrompt: buildToastPrompt },
  { spec: navIndicatorSpec, buildPrompt: buildNavIndicatorPrompt },
  { spec: modalEntranceSpec, buildPrompt: buildModalEntrancePrompt },
  { spec: themeRevealSpec, buildPrompt: buildThemeRevealPrompt },
  { spec: tiltCardSpec, buildPrompt: buildTiltCardPrompt },
  { spec: dockMagnificationSpec, buildPrompt: buildDockMagnificationPrompt },
  { spec: textScrambleSpec, buildPrompt: buildTextScramblePrompt },
  { spec: likeBurstSpec, buildPrompt: buildLikeBurstPrompt },
  { spec: swipeStackSpec, buildPrompt: buildSwipeStackPrompt },
  { spec: scrollTextRevealSpec, buildPrompt: buildScrollTextRevealPrompt },
  { spec: scrollCardStackSpec, buildPrompt: buildScrollCardStackPrompt },
  { spec: scrollParallaxSpec, buildPrompt: buildScrollParallaxPrompt },
  { spec: scrollImageZoomSpec, buildPrompt: buildScrollImageZoomPrompt },
  { spec: autoHideNavSpec, buildPrompt: buildAutoHideNavPrompt },
  { spec: dragStepperSpec, buildPrompt: buildDragStepperPrompt },
  { spec: elasticSliderSpec, buildPrompt: buildElasticSliderPrompt },
  { spec: pullToRefreshSpec, buildPrompt: buildPullToRefreshPrompt },
  { spec: magneticKnobSpec, buildPrompt: buildMagneticKnobPrompt },
  { spec: rangeSliderSpec, buildPrompt: buildRangeSliderPrompt },
];

// Navigation and search do not need to import the interactive demos.
export const livePromptModules = promptModules.filter(({ spec }) => spec.status === "live");
