"use client";

import { useState } from "react";
import { BURST } from "../../content/effects/like-burst/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { LikeBurst } from "./LikeBurst";

export const LikeBurstDemo: EffectModule["Demo"] = ({ params, locale }) => {
  const [liked, setLiked] = useState(false);
  return (
    <LikeBurst
      label={locale === "zh" ? "点赞" : "Like"}
      liked={liked}
      onChange={setLiked}
      count={readNumber(params, "count", BURST.count)}
      radius={readNumber(params, "radius", BURST.radius)}
      bounce={readNumber(params, "bounce", BURST.bounce)}
      duration={readNumber(params, "duration", BURST.duration)}
    >
      <span className="text-2xl font-semibold tabular-nums" aria-hidden>
        {liked ? 129 : 128}
      </span>
    </LikeBurst>
  );
};
