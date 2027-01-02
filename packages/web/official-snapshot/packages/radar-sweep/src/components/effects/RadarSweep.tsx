"use client";
import { memo, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useInView, useRaf } from "./motion-kit";

const contacts = [
  { a: 35, r: 31 },
  { a: 132, r: 22 },
  { a: 273, r: 35 },
  { a: 321, r: 17 },
];
const Grid = memo(function Grid() {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden
      fill="none"
    >
      {[19, 38, 57, 76, 89, 98].map((r) => (
        <circle key={r} r={r} stroke="#6ae8ca" strokeOpacity={r === 89 ? 0.52 : 0.24} strokeWidth=".8" />
      ))}
      {Array.from({ length: 72 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + i * 5 + ")"}
          d={i % 9 === 0 ? "M0 -96V-86M0 -84V0" : i % 3 === 0 ? "M0 -96v6" : "M0 -96v3"}
          stroke="#9fffe5"
          strokeOpacity={i % 9 ? 0.56 : 0.32}
          strokeWidth={i % 9 ? 0.9 : 0.7}
        />
      ))}
      <circle r="3" fill="#c1fbe9" />
    </svg>
  );
});

export function RadarSweep({
  zh,
  beam,
  period,
  compact,
}: {
  zh: boolean;
  beam: number;
  period: number;
  compact?: boolean;
}) {
  const [run, set] = useState(true);
  const [degrees, turn] = useState(35);
  const { ref, inView } = useInView<HTMLButtonElement>();
  const reduced = useReducedMotion();
  useRaf(run && inView && !reduced, (dt) => turn((x) => (x + (360 * dt) / period) % 360));
  const label = reduced
    ? zh
      ? "单步扫描"
      : "Step sweep"
    : run
      ? zh
        ? "暂停扫描"
        : "Pause sweep"
      : zh
        ? "继续扫描"
        : "Resume sweep";
  const position = Math.floor(degrees);
  return (
    <button
      type="button"
      ref={ref}
      aria-label={label}
      aria-pressed={reduced ? undefined : run}
      className="relative isolate aspect-square max-w-full overflow-hidden rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
      style={{
        width: compact ? 172 : 254,
        background: "radial-gradient(circle,#0f3c3e 0%,#08282d 58%,#041721 72%)",
        boxShadow: "0 7px 20px #05212b40,inset 0 0 0 2px #607e86,inset 0 0 16px #010d14",
      }}
      onKeyDown={(e) => {
        if (e.repeat && e.key === "Enter") e.preventDefault();
      }}
      onClick={() => (reduced ? turn((a) => (a + 45) % 360) : set(!run))}
    >
      <span
        aria-hidden
        className="absolute inset-[6%] rounded-full"
        style={{
          background: `conic-gradient(from ${(degrees - beam).toFixed(2)}deg,transparent,#1ddc9b42 ${beam * 0.62}deg,#1dffbdba ${beam}deg,transparent ${beam}deg)`,
        }}
      />
      <Grid />
      <span
        aria-hidden
        className="absolute top-[6%] left-1/2 h-[44%] w-px origin-bottom bg-[#89ffda]"
        style={{ transform: "rotate(" + degrees + "deg)", boxShadow: "0 0 7px #32ffb8" }}
      />
      {contacts.map(({ a, r }) => {
        const light = Math.max(0, 1 - ((degrees - a + 360) % 360) / beam);
        return (
          <span
            key={a}
            aria-hidden
            className="absolute inset-0"
            style={{ transform: "rotate(" + a + "deg)" }}
          >
            <span
              className="absolute left-1/2 size-2 -translate-1/2 rounded-full"
              style={{
                top: 50 - r + "%",
                background: light > 0.5 ? "#eaffaa" : "#60ffce",
                opacity: 0.54 + light * 0.46,
                boxShadow: "0 0 10px #57ffca",
              }}
            >
              <span
                className="absolute inset-0 rounded-full border border-[#96ffca]"
                style={{ transform: "scale(" + (1 + (1 - light) * 3) + ")", opacity: light }}
              />
            </span>
          </span>
        );
      })}
      <span
        aria-hidden
        className="absolute bottom-[15%] left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#65e6c144] bg-[#041d23dd] px-2 py-0.5 font-mono text-xs font-bold text-[#99ffde]"
      >
        <svg width="11" height="12" viewBox="0 0 12 12" fill="currentColor">
          <path
            d={reduced ? "M1 1v10l7-5ZM9 1h2v10H9Z" : run ? "M2 1h3v10H2Zm5 0h3v10H7Z" : "M2 1v10l9-5Z"}
          />
        </svg>
        {String(position).padStart(3, "0")}°
      </span>
    </button>
  );
}
