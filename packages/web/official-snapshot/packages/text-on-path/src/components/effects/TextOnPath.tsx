"use client";
import { useId, useState } from "react";
import { center, accent, useClock } from "./interaction-tools";

export function TextOnPath({
  zh,
  radius,
  period,
}: {
  zh: boolean;
  radius: number;
  period: number;
}) {
  const label = zh ? "文字路径环绕" : "Text on a Path";
  const [paused, setPaused] = useState(false);
  const { ref, time } = useClock(!paused);
  const phase = (time % period) / period;
  const loop = {
    ref,
    "aria-pressed": paused,
    "aria-label": label,
    onClick: () => setPaused((v) => !v),
  };
  const id = useId();
  const title = zh ? "山川 · 河流 · 湖泊 · 海洋 · " : "Land · Sea · Sky · Sun · ";
  return (
    <button
      type="button"
      {...loop}
      aria-label={title}
      style={{ ...center, width: 160, height: 160 }}
    >
      <svg viewBox="0 0 160 160" width="160" height="160" fill="currentColor">
        <defs>
          <path
            id={id}
            d={
              "M" +
              (80 - radius) +
              " 80 a" +
              radius +
              " " +
              radius +
              " 0 1 1 " +
              radius * 2 +
              " 0 a" +
              radius +
              " " +
              radius +
              " 0 1 1 " +
              -2 * radius +
              " 0"
            }
          />
        </defs>
        <text transform={"rotate(" + phase * 360 + " 80 80)"} fontSize={16} fontWeight={700}>
          <textPath
            href={"#" + id}
            textLength={radius * 2 * Math.PI}
            lengthAdjust="spacingAndGlyphs"
          >
            {title}
          </textPath>
        </text>
        <text x="80" y="90" textAnchor="middle" fontSize="30" fill={accent}>
          {paused ? "▶" : "✳"}
        </text>
      </svg>
    </button>
  );
}
