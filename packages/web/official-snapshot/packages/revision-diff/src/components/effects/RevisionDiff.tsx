"use client";
import { plainSurface as surface, controlWell as inset } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState } from "react";
import { Switcher, hint, ease, tone, teal } from "./motion-controls";
export function RevisionDiff({
  zh,
  gap,
  duration,
  shift = 28,
  stagger = 60,
}: {
  zh: boolean;
  gap: number;
  duration: number;
  shift?: number;
  stagger?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [mode, set] = useState(0);
  const split = mode === 1;
  const red = tone("#b5344d", "#ff9aaa");
  return (
    <div style={surface}>
      <Switcher borderless
        labels={zh ? ["行内", "并排"] : ["Inline", "Side by side"]}
        current={mode}
        select={set}
        ms={ms}
      />
      <div
        style={{
          position: "relative",
          height: 118,
          marginTop: 12,
          background: inset,
          borderRadius: 12,
        }}
      >
        <div style={{ ...hint, position: "absolute", top: 12, left: 12 }}>
          {zh ? "发布计划" : "Release plan"}
        </div>
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: "34px 0 7px 50%",
            width: 1,
            background: "var(--color-muted)",
            opacity: split ? 0.32 : 0,
            transition: `opacity ${ms}ms`,
          }}
        />
        {[0, 1].map((i) => {
          const Mark = i ? "ins" : "del",
            color = i ? teal : red;
          const timing = `${ms}ms ${ease} ${ms ? (split ? i : 1 - i) * stagger : 0}ms`;
          const date = (zh ? ["周一", "周五"] : ["Mon", "Fri"])[i];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                textAlign: "center",
                width: split ? `calc(50% - ${gap / 2}px)` : "24%",
                left: split ? (i ? `calc(50% + ${gap / 2}px)` : "0") : i ? "68%" : "42%",
                top: split ? 40 + shift : 44,
                transition: `left ${timing}, top ${timing}, width ${timing}`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  bottom: "100%",
                  visibility: split ? "visible" : "hidden",
                  left: 0,
                  right: 0,
                  paddingBottom: 4,
                  fontSize: 12,
                  color,
                  opacity: split ? 1 : 0,
                  transition: `opacity ${timing}`,
                }}
              >
                {(zh ? ["原文", "修订"] : ["Before", "After"])[i]}
              </div>
              <Mark
                style={{
                  display: "block",
                  padding: "7px 0",
                  borderRadius: 6,
                  background: i ? "#14b89623" : "#ed49741f",
                  color,
                  fontWeight: 650,
                  whiteSpace: "nowrap",
                  textDecorationThickness: "1.5px",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    maxWidth: split ? 64 : 0,
                    verticalAlign: "bottom",
                    overflow: "hidden",
                    transition: `max-width ${timing}`,
                  }}
                >
                  {zh ? "安排在" : "Ship\u00a0"}
                </span>
                {date}
              </Mark>
            </div>
          );
        })}
        <span
          style={{
            position: "absolute",
            top: 50,
            left: 12,
            opacity: split ? 0 : 1,
            transition: `opacity ${ms / 2}ms`,
          }}
        >
          {zh ? "上线时间" : "Ship on"}
        </span>
        <div
          aria-hidden
          style={{
            position: "absolute",
            bottom: 17,
            left: 12,
            ...hint,
            opacity: split ? 0 : 1,
            transition: `opacity ${ms / 2}ms`,
          }}
        >
          {!split && (zh ? "1 处修改" : "1 change")}
        </div>
      </div>
    </div>
  );
}
