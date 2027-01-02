"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; speed: number; scale: number; blur: number };

export function MeshGradient({ zh, speed, scale, blur }: Props) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const running = !paused && !hidden && !reduced;
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <button
        type="button"
        aria-pressed={paused}
        aria-label={paused ? (zh ? "继续渐变漂移" : "Resume gradient drift") : zh ? "暂停渐变漂移" : "Pause gradient drift"}
        className={`relative h-[200px] w-full overflow-hidden rounded-2xl border border-line ${focusRing}`}
        onClick={() => setPaused((value) => !value)}
      >
        <span className="absolute inset-0 bg-[#5315bb]" aria-hidden>
          {["#ff6724", "#ffb4a2", "#f3298e", "#5331ff"].map((color, i) => (
            <span key={color} className="absolute rounded-[48%]" style={{
              background: color,
              left: ["-22%", "24%", "69%", "-5%"][i],
              top: ["-34%", "3%", "20%", "75%"][i],
              width: "56%", height: "60%",
              scale: String(scale),
              filter: `blur(${blur / scale}px)`,
              animation: `fc-mesh-drift ${speed}s ease-in-out -${speed * i * .48}s infinite alternate`,
              animationPlayState: running ? "running" : "paused",
            }} />
          ))}
        </span>
        <span aria-hidden className="absolute bottom-3 left-3 grid size-8 place-items-center rounded-full bg-black/35 text-white backdrop-blur">
          <Icon name={paused ? "play" : "pause"} size={16} />
        </span>
      </button>
      <style>
        {"@keyframes fc-mesh-drift { 0% { transform: translate(-16%, -12%) rotate(0); } 100% { transform: translate(28%, 19%) rotate(140deg); } }"}
      </style>
    </div>
  );
}
