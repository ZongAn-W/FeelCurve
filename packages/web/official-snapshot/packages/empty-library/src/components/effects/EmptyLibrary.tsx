"use client";
import { plainSurface as surface } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState } from "react";
import { landscape } from "./interaction-tools";
import { Action, ease, blue, Stroke, spreadRow } from "./motion-controls";
export function EmptyLibrary({
  zh,
  travel,
  duration,
  angle = 14,
  stagger = 60,
  fold = 40,
}: {
  zh: boolean;
  travel: number;
  duration: number;
  angle?: number;
  stagger?: number;
  fold?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [full, show] = useState(false);
  return (
    <div style={surface}>
      <div
        aria-hidden
        style={{
          position: "relative",
          width: 144,
          height: 140,
          margin: "0 auto 8px",
          perspective: 360,
        }}
      >
        <svg
          width={144}
          height={89}
          viewBox="0 0 144 89"
          style={{ position: "absolute", bottom: 4, filter: "drop-shadow(0 6px 7px #26469622)" }}
        >
          <path
            fill="#2e55bc"
            d="M0 13Q0 2 12 2h34q6 0 12 8l4 4h70q12 0 12 12v50q0 12-12 12H12Q0 88 0 76Z"
          />
        </svg>
        {[0, 1].map((i) => {
          const dir = i ? 1 : -1;
          const timing = `${ms}ms ${ease} ${ms ? (full ? i : 1 - i) * stagger : 0}ms`;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                bottom: 17,
                left: 39,
                width: 66,
                height: 80,
                padding: 4,
                borderRadius: 8,
                background: "#fdfdff",
                boxShadow: "0 3px 8px #09193424",
                transformOrigin: "50% 90%",
                transform: full
                  ? `translate(${dir * (24 + travel / 2)}px,-${26 + travel * 0.65}px) rotate(${dir * angle}deg)`
                  : `translate(${dir * 6}px,15px) rotate(${dir * 3}deg) scale(.75)`,
                transition: `transform ${timing}`,
              }}
            >
              <div
                style={{ width: "100%", height: 59, borderRadius: 5, background: landscape(i + 4) }}
              />
              <div
                style={{
                  width: "55%",
                  height: 4,
                  borderRadius: 4,
                  background: "#ccd6ed",
                  marginTop: 5,
                }}
              />
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            bottom: 4,
            width: "100%",
            height: 68,
            display: "grid",
            placeItems: "center",
            background: "linear-gradient(150deg,#80caff,#4471ed 85%)",
            color: "white",
            borderRadius: "9px 9px 13px 13px",
            boxShadow: "inset 0 1px #ffffffa0,0 -2px 4px #12296928",
            transformOrigin: "50% 100%",
            transform: `rotateX(${full ? -fold : -6}deg)`,
            transition: `transform ${ms}ms ${ease} ${ms && !full ? stagger : 0}ms`,
          }}
        >
          <Stroke d={full ? "M4 12l5 5L20 6" : "M5 12h14M12 5v14"} size={26} />
        </div>
      </div>
      <div style={spreadRow}>
        <output style={{ fontWeight: 600 }}>
          {full ? (zh ? "2 份档案" : "2 files") : zh ? "暂无档案" : "No files"}
        </output>
        <Action style={{ color: blue, background: "light-dark(#eef1ff, #323750)", padding: "9px 14px", fontSize: 13 }} onClick={() => show((v) => !v)}>
          {full ? (zh ? "清空" : "Clear") : zh ? "载入示例" : "Load samples"}
        </Action>
      </div>
    </div>
  );
}
