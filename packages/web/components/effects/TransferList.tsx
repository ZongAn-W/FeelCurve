"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { panel, row } from "./interaction-tools";
import { Key, Reveal, stack } from "./control-parts";

export function TransferList({
  zh,
  gap,
  duration,
}: {
  zh: boolean;
  gap: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [right, set] = useState([false, false, false]),
    [checked, check] = useState([false, false, false]);
  function move(to: boolean) {
    set(right.map((v, i) => (checked[i] ? to : v)));
    check([false, false, false]);
  }
  return (
    <div style={{ ...row, gap, width: "100%" }}>
      {[false, true].map((side) => (
        <div
          key={String(side)}
          style={{ ...panel, width: "34%", height: 148, order: side ? 2 : 0, padding: 6 }}
        >
          {right.map((v, i) =>
            v !== side ? null : (
              <Reveal key={i} ms={ms} distance={0} x={side ? -gap : gap}>
                <Key
                  style={{ width: "100%", marginBottom: 2, minHeight: 42 }}
                  aria-pressed={checked[i]}
                  onClick={() => check(checked.map((b, j) => (j === i ? !b : b)))}
                >
                  {"ABC"[i]}
                </Key>
              </Reveal>
            ),
          )}
        </div>
      ))}
      <div style={{ ...stack, order: 1 }}>
        {[true, false].map((side) => (
          <Key
            key={String(side)}
            aria-label={side ? (zh ? "移到右栏" : "Move right") : zh ? "移到左栏" : "Move left"}
            onClick={() => move(side)}
          >
            {side ? "→" : "←"}
          </Key>
        ))}
      </div>
    </div>
  );
}
