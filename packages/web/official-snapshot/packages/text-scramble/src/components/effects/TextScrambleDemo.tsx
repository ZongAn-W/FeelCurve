"use client";

import { useState } from "react";
import { SCRAMBLE } from "../../content/effects/text-scramble/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TextScramble } from "./TextScramble";

export const TextScrambleDemo: EffectModule["Demo"] = ({ params, locale, compact, preview }) => {
  const [replay, setReplay] = useState(0);
  const zh = locale === "zh";
  return (
    <button
      type="button"
      data-demo="text-scramble"
      className="mx-auto flex cursor-pointer flex-col items-center gap-5 rounded-lg text-ink outline-offset-4 focus-visible:outline-2"
      onClick={() => setReplay((value) => value + 1)}
    >
      <TextScramble
        key={locale}
        text={zh ? "一闪而过" : "In a flash"}
        replay={replay}
        paused={preview && (!preview.visible || preview.play + preview.replay + replay === 0)}
        duration={readNumber(params, "duration", SCRAMBLE.duration)}
        frequency={readNumber(params, "frequency", SCRAMBLE.frequency)}
        density={readNumber(params, "density", SCRAMBLE.density)}
        className={`font-mono leading-tight font-semibold tracking-tight ${compact ? "text-[30px]" : "text-[clamp(30px,4vw,44px)]"}`}
      />
      <span className="demoSurface inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M3 6a5.5 5.5 0 1 1-.1 4M3 2v4h4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {zh ? "重播" : "Replay"}
      </span>
    </button>
  );
};
