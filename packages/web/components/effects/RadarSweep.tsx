"use client";
import { useState } from "react";
import { useClock, fill } from "./interaction-tools";
import { Key } from "./control-parts";

export function RadarSweep({ zh, beam, period }: { zh: boolean; beam: number; period: number }) {
  const [run, set] = useState(true),
    [manual, step] = useState(0);
  const { ref, time, reduced } = useClock(run);
  const degrees = reduced ? manual : ((time / period) * 360) % 360;
  return (
    <Key
      ref={ref}
      aria-label={
        reduced
          ? zh
            ? "单步扫描"
            : "Step sweep"
          : run
            ? zh
              ? "暂停扫描"
              : "Pause sweep"
            : zh
              ? "继续扫描"
              : "Resume sweep"
      }
      aria-pressed={reduced ? undefined : run}
      onClick={() => (reduced ? step((manual + 45) % 360) : set(!run))}
      style={{
        width: 156,
        height: 156,
        borderRadius: "50%",
        overflow: "hidden",
        background: "repeating-radial-gradient(circle,#15998b1a 0 22px,#14978d72 23px 24px)",
      }}
    >
      <span
        style={{
          ...fill,
          background:
            "conic-gradient(from " +
            (degrees - beam) +
            "deg,transparent,#1ac7a8 " +
            beam +
            "deg,transparent " +
            beam +
            "deg)",
        }}
      />
      {[35, 132, 273, 321].map((a, i) => (
        <span
          key={a}
          style={{
            position: "absolute",
            width: 10,
            height: 10,
            background: "#11958e",
            boxShadow: "0 0 10px #00ffaf",
            borderRadius: "50%",
            transform: "rotate(" + a + "deg) translateY(-" + (25 + i * 12) + "px)",
            opacity: 0.3 + 0.7 * Math.max(0, 1 - ((degrees - a + 360) % 360) / beam),
          }}
        />
      ))}
    </Key>
  );
}
