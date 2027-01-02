"use client";
import { plainSurface as surface, controlWell as inset } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState, type CSSProperties } from "react";
import { Action, hint, Stroke, blue, ease } from "./motion-controls";
export function TransferList({
  zh,
  gap,
  duration,
  arc = 12,
  stagger = 40,
  tilt = 8,
}: {
  zh: boolean;
  gap: number;
  duration: number;
  arc?: number;
  stagger?: number;
  tilt?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [side, assign] = useState([0, 0, 0]);
  const [checked, check] = useState<number[]>([]);
  const [flight, fly] = useState<number[]>([]);
  const names = zh ? ["阿岚", "小北", "可可"] : ["Ada", "Ben", "Cleo"];
  function move(to: number) {
    const ids = side
      .map((v, i) => (v !== to && checked.includes(i) ? i : -1))
      .filter((i) => i >= 0);
    if (!ids.length) return;
    assign(side.map((v, i) => (ids.includes(i) ? to : v)));
    fly(ids);
    check([]);
  }
  return (
    <div
      style={
        { ...surface, padding: 12, "--arc": arc + "px", "--tilt": tilt + "deg" } as CSSProperties
      }
    >
      <div
        style={{
          position: "relative",
          height: 166,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        {[0, 1].map((s) => (
          <div
            key={s}
            style={{
              width: `calc(50% - ${18 + gap}px)`,
              background: s ? "light-dark(#def4e8, #203b31)" : inset,
              borderRadius: 12,
              textAlign: "center",
              paddingTop: 8,
              ...hint,
            }}
          >
            {(zh ? ["候选", "已选"] : ["Pool", "Team"])[s]} · {side.filter((v) => v === s).length}
          </div>
        ))}
        {names.map((name, i) => {
          const s = side[i],
            order = flight.indexOf(i),
            chosen = checked.includes(i);
          const y = 34 + side.slice(0, i).filter((v) => v === s).length * 43;
          const timing = `${ms}ms ${ease} ${ms ? Math.max(0, order) * stagger : 0}ms`;
          const color = ["#4264d3", "#0b8071", "#ad4b27"][i];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                zIndex: order >= 0 ? 2 : 1,
                top: y,
                left: s ? `calc(50% + ${23 + gap}px)` : 5,
                width: `calc(50% - ${28 + gap}px)`,
                transition: `left ${timing},top ${timing}`,
              }}
            >
              <Action
                aria-pressed={chosen}
                aria-label={name + " " + (zh ? ["候选", "已选"] : ["Pool", "Team"])[s]}
                data-side={s}
                data-member={i}
                onClick={() => check(chosen ? checked.filter((id) => id !== i) : [...checked, i])}
                style={{
                  width: "100%",
                  padding: "4px 2px",
                  minHeight: 36,
                  gap: 4,
                  background: chosen ? "#3259c6" : surface.backgroundColor,
                  color: chosen ? "white" : "inherit",
                  boxShadow: "none",
                  animation:
                    ms && order >= 0
                      ? `fc-transfer-${s} ${ms}ms ease-in-out ${order * stagger}ms`
                      : "none",
                }}
              >
                <span
                  style={{
                    display: "grid",
                    placeItems: "center",
                    width: 20,
                    height: 20,
                    fontSize: 10,
                    color: "white",
                    background: chosen ? "#ffffff33" : color,
                    borderRadius: 30,
                  }}
                >
                  {chosen ? "✓" : "ABC"[i]}
                </span>
                {name}
              </Action>
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%,-50%)",
            display: "grid",
            gap: 8,
          }}
        >
          {[1, 0].map((to) => (
            <Action
              key={to}
              aria-label={to ? (zh ? "移到右栏" : "Move right") : zh ? "移到左栏" : "Move left"}
              disabled={!checked.some((i) => side[i] !== to)}
              onClick={() => move(to)}
              style={{ color: blue, padding: 5, width: 32 }}
            >
              <Stroke d={to ? "M3 12h18m-7-7 7 7-7 7" : "M21 12H3m7 7-7-7 7-7"} />
            </Action>
          ))}
        </div>
      </div>
      <style>{`@keyframes fc-transfer-1{50%{transform:translateY(calc(-1 * var(--arc))) rotate(var(--tilt))}}@keyframes fc-transfer-0{50%{transform:translateY(calc(-1 * var(--arc))) rotate(calc(-1 * var(--tilt)))}}`}</style>
    </div>
  );
}
