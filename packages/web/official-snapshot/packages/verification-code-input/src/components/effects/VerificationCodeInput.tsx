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
  return (
    <label className="relative grid w-full cursor-text grid-cols-6 gap-1 rounded-xl focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-indigo-500">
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
          className={
            "grid h-14 place-items-center rounded-xl border-2 bg-surface font-mono text-xl shadow-sm " +
            (value.length === 6
              ? "border-teal-500"
              : focused && i === value.length
                ? "border-indigo-500"
                : "border-line")
          }
        >
          {value[i] || "·"}
        </motion.span>
      ))}
      <span role="status" className="sr-only">
        {value.length === 6 ? (zh ? "已填满" : "All digits entered") : value.length + " / 6"}
      </span>
    </label>
  );
}
