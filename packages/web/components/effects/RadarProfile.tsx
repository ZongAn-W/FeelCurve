"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, accent } from "./interaction-tools";
import { Choices, box, tint } from "./control-parts";

export function RadarProfile({
  zh,
  thickness,
  duration,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  const [a, b, c, d] = [
    [80, 42, 68, 86],
    [40, 90, 48, 55],
    [96, 75, 24, 62],
  ][n];
  return (
    <div style={box}>
      <div style={row}>
        <svg width="112" height="104" viewBox="-56 -52 112 104" aria-hidden>
          {[16, 32, 48].map((r) => (
            <path
              key={r}
              d={"M0 -" + r + " L" + r + " 0 0 " + r + " -" + r + " 0Z"}
              fill={tint}
              stroke="currentColor"
              strokeOpacity=".26"
            />
          ))}
          <path
            style={{
              d:
                'path("M0 ' +
                -a * 0.48 +
                " L" +
                b * 0.48 +
                " 0 0 " +
                c * 0.48 +
                " " +
                -d * 0.48 +
                ' 0Z")',
              transition: "d " + ms + "ms",
            }}
            d={"M0 " + -a * 0.48 + " L" + b * 0.48 + " 0 0 " + c * 0.48 + " " + -d * 0.48 + " 0Z"}
            fill="#8272fc70"
            stroke={accent}
            strokeWidth={thickness}
          />
        </svg>
        <output style={{ fontSize: 12 }}>
          {[a, b, c, d].map((v, i) => (
            <div key={i}>
              {(zh ? ["采光", "湿度", "静谧", "通风"] : ["Light", "Humidity", "Quiet", "Air"])[i]}{" "}
              {v}%
            </div>
          ))}
        </output>
      </div>
      <Choices labels={zh ? ["甲", "乙", "丙"] : ["A", "B", "C"]} value={n} change={set} ms={ms} />
    </div>
  );
}
