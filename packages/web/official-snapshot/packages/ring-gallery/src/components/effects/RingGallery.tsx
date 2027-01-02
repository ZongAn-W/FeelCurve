"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, fill, landscape, useDrag } from "./interaction-tools";

export function RingGallery({
  zh,
  radius,
  duration,
}: {
  zh: boolean;
  radius: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "3D 环形画廊" : "3D Ring Gallery";
  const [turn, setTurn] = useState(0);
  const { offset, handlers } = useDrag((x, _y, cancel) => {
    if (!cancel) setTurn((n) => n - Math.round(x / 64));
  });
  const angle = (turn - (offset?.x ?? 0) / 64) * -60;
  return (
    <button
      type="button"
      {...handlers}
      aria-label={label + " " + ((((turn % 6) + 6) % 6) + 1) + "/6"}
      onClick={(e) => {
        if (!e.detail) setTurn((t) => t + 1);
      }}
      onKeyDown={(e) => {
        handlers.onKeyDown(e);
        if (!offset && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          setTurn((t) => t + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
      style={{ ...handlers.style, ...controlSurface, perspective: 540 }}
    >
      <span
        style={{
          ...center,
          width: 78,
          height: 100,
          transformStyle: "preserve-3d",
          transform: "rotateY(" + angle + "deg)",
          transition: offset ? "none" : "transform " + ms + "ms ease-out",
        }}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            style={{
              ...fill,
              ...center,
              background: landscape(i),
              borderRadius: 10,
              transform: "rotateY(" + i * 60 + "deg) translateZ(" + radius + "px)",
              color: "white",
              fontSize: 26,
              fontWeight: 700,
              boxShadow: "0 4px 15px #10132840",
            }}
          >
            {i + 1}
          </span>
        ))}
      </span>
    </button>
  );
}
