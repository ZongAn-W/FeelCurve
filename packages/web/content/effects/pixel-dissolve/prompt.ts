import { componentPrompt } from "../shared/component-prompt";
import { pixelDissolveSpec, instructions } from "./spec";

export const buildPixelDissolvePrompt = componentPrompt(pixelDissolveSpec, instructions);
