"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { play } from "./interaction-tools";
import { usePointerPreview } from "./usePointerPreview";
import { Stroke, tone } from "./motion-controls";

type Props = { zh: boolean; travel: number; duration: number; compact?: boolean };
function Drum({ zh, travel, duration, compact, minutes }: { minutes: boolean } & Props) {
  const [v, set] = useState(minutes ? 55 : 7);
  const digit = useRef<HTMLOutputElement>(null);
  const old = useRef<HTMLSpanElement>(null);
  const cycle = minutes ? 60 : 24;
  const step = minutes ? 5 : 1;
  const name = minutes ? (zh ? "分钟" : "minutes") : zh ? "小时" : "hours";
  const format = (value: number) => String(value).padStart(2, "0");
  function wrap(delta: number) {
    return (((v + delta * step) % cycle) + cycle) % cycle;
  }
  function change(dir: number) {
    const next = wrap(dir);
    if (next === v) return;
    const distance = Math.sign(dir) * travel;
    // Complementary masks keep both numbers legible where the two strips meet.
    const above = "inset(0 0 100% 0)";
    const below = "inset(100% 0 0 0)";
    old.current!.textContent = format(v);
    play(
      old.current,
      [
        { opacity: 1, transform: "none", clipPath: "inset(0 0 0 0)" },
        { opacity: 0.5, transform: `translateY(${-distance}px)`, clipPath: dir > 0 ? above : below },
      ],
      duration,
    );
    play(
      digit.current,
      [
        { opacity: 0.65, transform: `translateY(${distance}px)`, clipPath: dir > 0 ? below : above },
        { opacity: 1, transform: "none", clipPath: "inset(0 0 0 0)" },
      ],
      duration,
    );
    set(next);
  }
  const drag = usePointerPreview(
    0,
    (event, start) => Math.round((start.y - event.clientY) / 20),
    (n) => set(wrap(n)),
  );
  const shown = wrap(drag.current);
  return (
    <div role="group" aria-label={name} className="flex flex-col items-center">
      {([1, -1] as const).map((dir) => (
        <button
          key={dir}
          type="button"
          aria-label={(dir > 0 ? (zh ? "增加" : "Increase ") : zh ? "减少" : "Decrease ") + name}
          style={{ order: dir > 0 ? 0 : 2, height: compact ? 36 : 44, color: "var(--color-muted)" }}
          className="grid w-full place-items-center rounded-xl hover:text-ink focus-visible:outline-2"
          onClick={() => change(dir)}
        >
          <Stroke d={dir > 0 ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} size={23} width={2.4} />
        </button>
      ))}
      <div
        {...drag.events}
        role="spinbutton"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={cycle - step}
        aria-valuenow={shown}
        tabIndex={0}
        onKeyDown={(e) => {
          if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
          e.preventDefault();
          drag.cancel();
          change(
            e.key === "Home"
              ? -v / step
              : e.key === "End"
                ? (cycle - step - v) / step
                : e.key === "ArrowUp"
                  ? 1
                  : -1,
          );
        }}
        className="relative order-1 grid cursor-ns-resize touch-none place-items-center overflow-hidden rounded-2xl font-bold tabular-nums focus-visible:outline-2"
        style={{
          width: compact ? 82 : 112,
          height: compact ? 78 : 108,
          fontSize: compact ? 46 : 66,
          letterSpacing: "-.045em",
          background:
            "linear-gradient(var(--demo-panel,#3d424d),var(--demo-inset,#30343f) 49%,var(--color-line) 50%,var(--demo-inset,#242832) 52%,var(--demo-panel,#2e3039))",
          boxShadow: "inset 0 1px 2px #ffffff40,0 4px 7px #03081629",
          color: minutes ? tone("#b04b15", "#ffad69") : "var(--color-ink)",
        }}
      >
        <span aria-hidden ref={old} className="absolute opacity-0" />
        <output ref={digit}>{format(shown)}</output>
        <span
          aria-hidden
          className="absolute inset-x-0 top-1/2 h-px bg-black/30 shadow-[0_1px_0_#ffffff24]"
        />
        {["left", "right"].map((side) => (
          <span
            key={side}
            aria-hidden
            className="absolute top-1/2 h-3 w-1 -translate-y-1/2 rounded-sm"
            style={{ [side]: 1, background: "linear-gradient(#89909b,#494d55 48%,#1b1e24 50%,#79838d)" }}
          />
        ))}
      </div>
    </div>
  );
}

export function TimeAdjuster(props: Props) {
  const ms = useReducedMotion() ? 0 : props.duration;
  return (
    <div
      className="flex items-center gap-2 rounded-[26px] px-3 shadow-lg select-none"
      style={{ background: "var(--demo-panel,#191c24)", border: "1px solid var(--color-line)" }}
    >
      <Drum {...props} duration={ms} minutes={false} />
      <span aria-hidden className="flex flex-col gap-3">
        <i className="size-1.5 rounded-full bg-current" />
        <i className="size-1.5 rounded-full bg-current" />
      </span>
      <Drum {...props} duration={ms} minutes />
    </div>
  );
}
