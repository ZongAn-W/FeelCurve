"use client";

// Interaction inspired by 夏夏的AI灵感 · 验证码 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/21-diffuse-code.js
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

import { motion } from "motion/react";
export const codeDigits = (input: string) => input.replace(/[^0-9]/g, "").slice(0, 6);
type Props = {
  lift: number;
  duration: number;
  zh: boolean;
  value: string;
  onChange: (digits: string) => void;
};
export function VerificationCodeInput({ zh, lift, duration, value, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [focused, focus] = useState(false);
  const active = focused ? Math.min(value.length, 5) : -1;
  return (
    <label className="relative grid w-full cursor-text grid-cols-6 gap-1">
      <input
        aria-label={zh ? "六位验证码" : "Six-digit code"}
        type="text"
        autoComplete="off"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(codeDigits(e.target.value))}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
      />
      {Array.from({ length: 6 }, (_, i) => (
        <motion.span
          key={i}
          aria-hidden
          animate={{ y: value.length === 6 && ms ? [0, -lift, 0] : 0 }}
          transition={{
            duration: ms / 1000,
            delay: ms && value.length === 6 ? (i * ms) / 5000 : 0,
          }}
          className="relative grid h-14 place-items-center rounded-[12px] font-mono text-xl"
          style={{
            backgroundColor: value.length === 6
              ? "light-dark(#d7f4ea, #20423c)"
              : i === active
                ? "light-dark(#dce2ff, #454c77)"
                : "light-dark(#fff, #303138)",
            color: value.length === 6
              ? "light-dark(#096650, #82f2cf)"
              : value[i] || i === active
                ? "var(--color-ink)"
                : "light-dark(#767781, #b3b4be)",
            transition: ms ? "background-color 140ms ease, color 140ms ease" : "none",
          }}
        >
          {value[i] || "·"}
          {i === active && (
            <span className="absolute bottom-1.5 h-0.5 w-4 rounded-full bg-current" />
          )}
        </motion.span>
      ))}
      <span role="status" className="sr-only">
        {value.length === 6 ? (zh ? "已填满" : "All digits entered") : value.length + " / 6"}
      </span>
    </label>
  );
}
