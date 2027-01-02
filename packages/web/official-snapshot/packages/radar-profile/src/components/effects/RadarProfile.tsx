"use client";
import { plainSurface as surface } from "./control-surfaces";
import { useId, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { Switcher, tone, ease } from "./motion-controls";

const samples = [
  [80, 42, 68, 86],
  [40, 90, 48, 55],
  [96, 75, 24, 62],
];
function contour([a, b, c, d]: number[]) {
  return `M0 -${a} L${b} 0 L0 ${c} L-${d} 0 Z`;
}
export function RadarProfile({
  zh,
  thickness,
  duration,
  compact,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const id = useId();
  const [[n, previous], select] = useState([0, 0]);
  const values = samples[n];
  const ink = tone("#0a7469", "#66eed5");
  const labels = zh ? ["采光", "湿度", "静谧", "通风"] : ["Light", "Humidity", "Quiet", "Air"];
  const timing = ms + "ms " + ease;
  return (
    <div
      className="flex flex-col gap-2"
      style={{ ...surface, maxWidth: 376, padding: compact ? 12 : 18 }}
    >
      <div className="order-2">
        <Switcher borderless
          labels={zh ? ["甲", "乙", "丙"] : ["A", "B", "C"]}
          current={n}
          select={(i) => {
            if (n !== i) select([i, n]);
          }}
          ms={ms}
          color={ink}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <svg
          className="min-w-0 flex-1 overflow-visible"
          style={{ maxHeight: compact ? 114 : 188 }}
          viewBox="-116 -116 232 232"
          aria-hidden
        >
          <defs>
            <linearGradient id={id} x1="0" x2=".85" y2="1">
              <stop stopColor="#42e7cd" stopOpacity=".76" />
              <stop offset="1" stopColor="#3871fd" stopOpacity=".23" />
            </linearGradient>
          </defs>
          {[100, 75, 50, 25].map((r) => (
            <path
              key={r}
              d={contour([r, r, r, r])}
              stroke="currentColor"
              strokeOpacity=".22"
              strokeWidth="1.4"
              fill="#5ba9d6"
              fillOpacity=".06"
            />
          ))}
          <path
            d="M-100 0H100M0 -100V100"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity=".26"
            strokeDasharray="3 5"
          />
          {previous !== n && (
            <path
              d={contour(samples[previous])}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="5 5"
              opacity=".4"
            />
          )}
          <path
            d={contour(values)}
            style={{ d: 'path("' + contour(values) + '")', transition: "d " + timing }}
            fill={`url(#${id})`}
            stroke={ink}
            strokeWidth={thickness}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
          {values.map((v, i) => (
            <g key={i} transform={`rotate(${90 * i})`}>
              <circle
                r="6.5"
                fill={ink}
                stroke="var(--color-surface)"
                strokeWidth="2.5"
                style={{ transform: "translateY(-" + v + "px)", transition: "transform " + timing }}
              />
            </g>
          ))}
        </svg>
        <output className="grid w-[46%] shrink-0 gap-2 text-xs tabular-nums">
          {values.map((v, i) => {
            const delta = v - samples[previous][i];
            return (
              <span key={i} className="grid gap-1">
                <span className="flex items-center justify-between">
                  <span className="text-muted">{labels[i]}</span>
                  <strong>
                    {!compact && delta !== 0 && (
                      <span className="mr-2 font-normal text-muted">
                        {delta > 0 ? "+" : ""}
                        {delta}
                      </span>
                    )}
                    {v}%
                  </strong>
                </span>
                <span className="relative h-1 overflow-hidden rounded-full bg-surface-3">
                  <span
                    className="absolute inset-0 origin-left rounded-full"
                    style={{
                      transform: "scaleX(" + v / 100 + ")",
                      background: ink,
                      transition: "transform " + timing,
                    }}
                  />
                  {delta !== 0 && (
                    <span
                      className="absolute inset-y-0 w-0.5 bg-current"
                      style={{ left: samples[previous][i] + "%" }}
                    />
                  )}
                </span>
              </span>
            );
          })}
        </output>
      </div>
    </div>
  );
}
