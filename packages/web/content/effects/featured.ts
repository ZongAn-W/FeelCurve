import { magneticButton } from "./magnetic-button";
import { spotlightCard } from "./spotlight-card";
import { staggeredText } from "./staggered-text";
import { liquidGlassButton } from "./liquid-glass-button";
import { digitRoller } from "./digit-roller";
import { jellyToggle } from "./jelly-toggle";
import { scrollParallax } from "./scroll-parallax";
import { likeBurst } from "./like-burst";

// Keep the homepage independent of the full demo registry. Phones show the first four.
export const featuredModules = [
  magneticButton, spotlightCard, staggeredText, liquidGlassButton,
  digitRoller, jellyToggle, scrollParallax, likeBurst,
].filter(({ spec }) => spec.status === "live");
