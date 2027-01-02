"use client";

// Interaction inspired by 夏夏的AI灵感 · 多行输入与字数反馈 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/16-geo-textarea.js
import { useId, useState, type CSSProperties } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function countCharacters(s: string) {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)).length;
}
type Props = {
  limit: number;
  duration: number;
  zh: boolean;
  value: string;
  onChange: (s: string) => void;
};

const EASE = "cubic-bezier(0.22, 0.74, 0.22, 1)";
const WARM_FROM = 0.8;

const COLORS = {
  idle: "light-dark(#FFFFFF, #2B2C32)",
  focused: "light-dark(#F5F6F8, #31323A)",
  over: "light-dark(#FFEDE9, #412A2A)",
  overFocused: "light-dark(#FFE3DC, #4B2F2E)",
  text: "light-dark(#09090B, #F5F5F3)",
  muted: "light-dark(#737780, #A8ABB5)",
  track: "light-dark(#ECEEF2, #414249)",
  overText: "light-dark(#C33549, #FF917D)",
  accent: "light-dark(#147061, #71D9BB)",
  normalLight: "#147061",
  normalDark: "#71D9BB",
  amberLight: "#D99A2B",
  amberDark: "#F5C56B",
  overLight: "#C33549",
  overDark: "#FF917D",
} as const;

function mixHex(from: string, to: string, t: number) {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const channel = (shift: number) => {
    const start = (a >> shift) & 255;
    const end = (b >> shift) & 255;
    return Math.round(start + (end - start) * t);
  };
  const value = (channel(16) << 16) | (channel(8) << 8) | channel(0);
  return "#" + value.toString(16).padStart(6, "0").toUpperCase();
}

function warmColor(normal: string, amber: string, t: number) {
  if (t <= 0) return normal;
  if (t >= 1) return amber;
  return mixHex(normal, amber, t);
}

export function CharacterCounter({ zh, limit, duration, value, onChange }: Props) {
  const reduced = useReducedMotion();
  const ms = reduced ? 0 : duration;
  const [focused, setFocused] = useState(false);
  const id = useId();
  const count = countCharacters(value);
  const over = count > limit;
  const progress = limit > 0 ? Math.min(1, count / limit) : 0;
  const warmStep = Math.min(1, Math.max(0, (progress - WARM_FROM) / (1 - WARM_FROM)));
  const warmth = 1 - Math.pow(1 - warmStep, 2.5);
  const fill = over
    ? `light-dark(${COLORS.overLight}, ${COLORS.overDark})`
    : `light-dark(${warmColor(COLORS.normalLight, COLORS.amberLight, warmth)}, ${warmColor(COLORS.normalDark, COLORS.amberDark, warmth)})`;
  const background = over
    ? focused
      ? COLORS.overFocused
      : COLORS.over
    : focused
      ? COLORS.focused
      : COLORS.idle;
  const transition = (property: string) => (ms > 0 ? `${property} ${ms}ms ${EASE}` : "none");
  const style = {
    width: "100%",
    border: 0,
    borderRadius: 18,
    padding: 16,
    backgroundColor: background,
    boxShadow: "none",
    color: COLORS.text,
    outlineColor: over ? COLORS.overText : COLORS.accent,
    transition: transition("background-color"),
    "--cc-placeholder": COLORS.muted,
  } as CSSProperties;
  return (
    <div
      data-character-counter
      data-state={over ? "over" : "normal"}
      data-focused={focused ? "true" : "false"}
      className="has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid"
      style={style}
    >
      <textarea
        rows={3}
        aria-label={zh ? "备注" : "Notes"}
        aria-describedby={id}
        aria-invalid={over}
        placeholder={zh ? "写点备注…" : "Add a note…"}
        className="block w-full resize-none border-none bg-transparent text-sm leading-5 outline-none! placeholder:text-[color:var(--cc-placeholder)] forced-colors:focus-visible:outline-solid!"
        style={{ color: COLORS.text, caretColor: COLORS.accent }}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="mt-3 flex items-center gap-3">
        <div
          className="h-[5px] flex-1 overflow-hidden rounded-full"
          style={{ backgroundColor: COLORS.track }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: progress * 100 + "%",
              backgroundColor: fill,
              transition:
                ms > 0 ? `width ${ms}ms ${EASE}, background-color ${ms}ms ${EASE}` : "none",
            }}
          />
        </div>
        <output
          className="shrink-0 text-right text-xs leading-4 tabular-nums"
          style={{
            minWidth: zh ? 54 : 84,
            color: over ? COLORS.overText : COLORS.muted,
            transition: transition("color"),
          }}
          id={id}
        >
          {over ? (zh ? "超出 " : "Over by ") + (count - limit) : count + " / " + limit}
        </output>
      </div>
    </div>
  );
}
