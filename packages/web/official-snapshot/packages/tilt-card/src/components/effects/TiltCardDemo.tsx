"use client";

import { useId } from "react";
import { TiltCard } from "./TiltCard";
import { TILT } from "../../content/effects/tilt-card/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";

function Balloon() {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full drop-shadow-lg" fill="none">
      <path d="M209 100l6 26m20-26-7 26m-7-26v27" stroke="#453339" strokeWidth="1.4" />
      <path d="M213 123h17l-2 10h-13z" fill="#773F27" />
      <path d="M213 124h17" stroke="#FFBF65" strokeWidth="3" />
      <path d="M211 109c-9-18-31-27-31-53a41 39 0 0 1 82 0c0 26-22 35-31 53z" fill="#ED4E2D" />
      <path
        d="M215 109c-5-18-21-32-21-54 0-23 13-38 27-38s27 15 27 38c0 22-16 36-21 54z"
        fill="#FFE6AC"
      />
      <path d="M219 109c-2-19-9-35-9-54s6-38 11-38 11 19 11 38-8 35-9 54z" fill="#FF672B" />
      <path
        d="M180 59q42 31 82-4c0 26-22 36-31 54h-20c-8-17-30-27-31-50"
        fill="#8B2224"
        opacity=".22"
      />
      <path d="M211 108h20" strokeWidth="4" stroke="#472E38" />
    </svg>
  );
}

export const TiltCardDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const sky = useId();
  return (
    <TiltCard
      label={
        locale === "zh"
          ? "倾斜山谷上空的热气球卡片，按住方向键试试"
          : "Tilt the balloon over the valley. Hold an arrow key to try it."
      }
      angle={readNumber(params, "angle", TILT.angle)}
      perspective={readNumber(params, "perspective", TILT.perspective)}
      depth={readNumber(params, "depth", TILT.depth)}
      stiffness={readNumber(params, "stiffness", TILT.stiffness)}
      damping={readNumber(params, "damping", TILT.damping)}
      className={`mx-auto block aspect-[8/5] max-w-full cursor-crosshair rounded-2xl outline-offset-4 focus-visible:outline-2 ${compact ? "w-[222px]" : "w-[360px]"}`}
      foreground={<Balloon />}
    >
      <svg className="h-full w-full" viewBox="0 0 320 200" fill="none">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#508AC4" />
            <stop offset=".45" stopColor="#A4D8E4" />
            <stop offset=".69" stopColor="#FFE4AD" />
          </linearGradient>
        </defs>
        <path fill={`url(#${sky})`} d="M0 0h320v200H0z" />
        <circle cx="75" cy="70" r="30" fill="#FFF2CA" />
        <path
          d="M0 49l57 4H0zm83 23 40-4 53 5zm174 1 63-9v10zM13 81l58-1-17 4z"
          fill="white"
          opacity=".68"
        />
        <path
          d="M0 121 39 92l13 4 15-9 10 4 48-34 33 34 14-11 43 42 74-35 31 14v68H0z"
          fill="#5F90A8"
        />
        <path
          d="m71 95 54-38 33 34-25-14-5 5-5-10-17 23 4-15-22 14 7-9zm87 0 14-15 23 22-19-11-4 8-3-9z"
          fill="#FFF5DA"
        />
        <path d="m0 86 44 14 40 24 56 6 28 11 57-7 64-23 31-25v114H0z" fill="#33677D" />
        <path d="m0 104 39 12 63 31 46 10h65l72-37 35-12v92H0z" fill="#214561" />
        <path d="M75 164h165l-53 7 70 10-146 19h-23l138-18-73-11z" fill="#FFDEA5" />
        <path
          d="M0 132l64 27 54 10 37 11-51 7-53 13H0zm320-12-52 34-52 13 60 13-52 10-11 10h107z"
          fill="#132D46"
        />
      </svg>
    </TiltCard>
  );
};
