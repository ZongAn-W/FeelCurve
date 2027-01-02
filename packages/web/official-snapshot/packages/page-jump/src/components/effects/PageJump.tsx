"use client";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState, useRef } from "react";
import { clamp, play, landscape } from "./interaction-tools";
import { Action, hint, spreadRow, Stroke, ease, inset, blue } from "./motion-controls";
import { plainSurface } from "./control-surfaces";
export function PageJump({
  zh,
  size,
  duration,
  travel = 36,
  tilt = 18,
}: {
  zh: boolean;
  size: number;
  duration: number;
  travel?: number;
  tilt?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [n, set] = useState(1),
    [q, edit] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const label = zh ? "页码" : "Page";
  function jumpToInput() {
    if (!q.trim()) return;
    jump(Number(q));
    edit("");
  }
  function jump(value: number) {
    if (!Number.isFinite(value)) return;
    const next = clamp(Math.trunc(value), 1, 12);
    const dir = Math.sign(next - n);
    if (!dir) return;
    set(next);
    play(
      card.current,
      [
        {
          transform: `perspective(260px) translateX(${dir * travel}px) rotateY(${-tilt * dir}deg)`,
          opacity: 0.4,
        },
        { transform: "none", opacity: 1 },
      ],
      ms,
    );
  }
  return (
    <div style={plainSurface}>
      <div style={{ ...spreadRow, overflow: "hidden" }}>
        <Action
          style={{ padding: 6, outlineOffset: -3, background: "light-dark(#eceef2, #414249)" }}
          aria-label={zh ? "上一页" : "Previous page"}
          disabled={n === 1}
          onClick={() => jump(n - 1)}
        >
          <Stroke d="M15 6l-6 6 6 6" />
        </Action>
        <div ref={card} style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span
            aria-hidden
            style={{
              width: 42,
              height: 56,
              background: landscape((n - 1) % 6),
              borderRadius: 6,
              boxShadow: "3px 3px var(--color-line)",
            }}
          />
          <output style={{ fontSize: 23, fontWeight: 700 }}>
            {n} <span style={hint}>/ 12</span>
          </output>
        </div>
        <Action
          style={{ padding: 6, outlineOffset: -3, background: "light-dark(#eceef2, #414249)" }}
          aria-label={zh ? "下一页" : "Next page"}
          disabled={n === 12}
          onClick={() => jump(n + 1)}
        >
          <Stroke d="M9 6l6 6-6 6" />
        </Action>
      </div>
      <div style={{ position: "relative", display: "flex", margin: "10px 0" }}>
        <div
          aria-hidden
          style={{
            position: "absolute",
            pointerEvents: "none",
            top: 17,
            left: "4.1667%",
            right: "4.1667%",
            height: 2,
            background: "var(--color-line)",
          }}
        />
        {Array.from({ length: 12 }, (_, i) => (
          <Action
            key={i}
            aria-label={label + " " + (i + 1)}
            aria-current={i + 1 === n ? "page" : undefined}
            onClick={() => jump(i + 1)}
            style={{ flex: 1, height: 36, background: "transparent", padding: 0 }}
          >
            <span
              style={{ background: "var(--color-muted)", width: 4, height: 10, borderRadius: 4 }}
            />
          </Action>
        ))}
        <span
          aria-hidden
          style={{
            position: "absolute",
            pointerEvents: "none",
            background: blue,
            left: ((n - 0.5) / 12) * 100 + "%",
            height: size,
            width: size,
            top: "50%",
            borderRadius: 20,
            transform: "translate(-50%,-50%)",
            boxShadow: "0 2px 7px #345dc338",
            transition: `left ${ms}ms ${ease}`,
          }}
        />
      </div>
      <div style={spreadRow}>
        <input
          aria-label={label}
          type="number"
          step="any"
          placeholder={zh ? "输入页码" : "Page number"}
          className="placeholder:text-muted"
          value={q}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            jumpToInput();
          }}
          style={{
            width: "100%",
            minWidth: 0,
            background: inset,
            borderRadius: 9,
            padding: "6px 10px",
            fontSize: 16,
          }}
        />
        <Action
          onClick={jumpToInput}
          style={{
            background: "#345dc3",
            color: "white",
            minWidth: 72,
            whiteSpace: "nowrap",
            minHeight: 36,
          }}
        >
          {zh ? "跳转" : "Go"}
          <Stroke d="M4 12h16m-6-6 6 6-6 6" size={15} />
        </Action>
      </div>
    </div>
  );
}
