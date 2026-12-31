"use client";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { stack, usePad } from "./control-parts";

export function LightPad({ zh, size, duration }: { zh: boolean; size: number; duration: number }) {
  const ms = useReducedMotion() ? 0 : duration;
  const [x, y, pad] = usePad(50, 50);
  const value = 2700 + 38 * x + "K · " + (100 - y) + "%";
  return (
    <div style={stack}>
      <button
        type="button"
        {...pad}
        aria-label={(zh ? "调节色温和亮度 " : "Adjust warmth and brightness ") + value}
        style={{
          ...pad.style,
          width: 220,
          height: 116,
          borderRadius: 16,
          background:
            "linear-gradient(#ffffffaa,transparent 50%,#141126ab),linear-gradient(90deg,#fc8139,#fff0be,#579ded)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: x + "%",
            top: y + "%",
            width: size,
            height: size,
            borderRadius: "50%",
            border: "3px solid white",
            boxShadow: "0 1px 5px #17152499",
            transform: "translate(-50%,-50%)",
            transition: "top " + ms + "ms,left " + ms + "ms",
            pointerEvents: "none",
          }}
        />
      </button>
      <output>{value}</output>
    </div>
  );
}
