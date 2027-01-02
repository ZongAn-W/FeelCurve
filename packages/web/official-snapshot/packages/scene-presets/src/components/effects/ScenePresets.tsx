"use client";
import { plainSurface as surface } from "./control-surfaces";
import { useId, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useInView } from "./motion-kit";
import { tone } from "./motion-controls";

export function ScenePresets({
  zh,
  travel,
  duration,
  compact,
}: {
  zh: boolean;
  travel: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const { ref, inView } = useInView<HTMLDivElement>();
  const [day, daylight] = useState(true);
  const [custom, override] = useState(false);
  const [[lamp, fan], switches] = useState([true, true]);
  const glow = useId();
  const active = custom ? 2 : day ? 0 : 1;
  const labels = zh ? ["早晨", "夜间", "自定义"] : ["Morning", "Night", "Custom"];
  const fade = { transition: "opacity " + ms + "ms ease" };
  const tint = day ? "#efc48c" : "#333455";
  return (
    <div ref={ref} style={{ ...surface, maxWidth: 374, padding: 0, overflow: "hidden" }}>
      <style>{`@keyframes fc-room-spin {to{transform:rotate(360deg)}}`}</style>
      <div className="relative">
        <svg
          aria-hidden
          viewBox="0 0 360 140"
          className="block w-full"
          style={{ background: tint, transition: "background-color " + ms + "ms" }}
        >
          <defs>
            <radialGradient id={glow}>
              <stop stopColor="#fff0ad" stopOpacity=".94" />
              <stop offset="1" stopColor="#ffbc53" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect y="119" width="360" height="21" fill={day ? "#bc794f" : "#1c223c"} />
          <path d="M0 0H71V119H0Z" fill="#2b1838" opacity=".18" />
          <rect x="91" y="12" width="118" height="83" rx="3" fill="#f8e3bf" />
          <rect x="96" y="17" width="108" height="73" fill="#203867" />
          <path d="M104 37h2m16 5h2m9-11h2m22 8h2m35-11h2m-5 17h2" stroke="#d2e2fc" strokeWidth="2" />
          <circle cx="177" cy="36" r="10" fill="#fff9cc" />
          <circle cx="173" cy="33" r="9" fill="#203867" />
          <g style={{ ...fade, opacity: +day }}>
            <rect x="96" y="17" width="108" height="73" fill="#85cde2" />
            <circle cx="121" cy="37" r="13" fill="#fff3b4" />
            <path d="M146 46q8-10 16-3 8-14 18 0l14 3Z" fill="#fff" />
          </g>
          <path d="M96 60h23v12h12V51h18v25h11V62h21V52h23v38H96Z" fill={day ? "#65a6a2" : "#142647"} />
          <path
            d="M103 66h4m30-5h4m-4 6h4m25 2h4m17-7h4m0 8h4"
            stroke="#ffda92"
            strokeWidth="3"
            style={{ ...fade, opacity: day ? 0 : 1 }}
          />
          <path d="M150 13v78M93 56h113" stroke="#ebdfd0" strokeWidth="4" />
          <path d="M96 90H204L127 139H18Z" fill="#fff4c6" style={{ ...fade, opacity: day ? 0.32 : 0 }} />
          <g fill={day ? "#206b65" : "#30345a"}>
            <rect x="100" y="76" width="119" height="39" rx="13" />
            <rect x="87" y="96" width="147" height="30" rx="8" />
          </g>
          <rect x="104" y="99" width="110" height="12" rx="6" fill={day ? "#58a599" : "#505082"} />
          <path d="M97 124v8m124-8v8" stroke="#362942" strokeWidth="6" />
          <rect
            x="115"
            y="81"
            width="23"
            height="21"
            rx="5"
            transform="rotate(-12 126 91)"
            fill={day ? "#ffae58" : "#bb785d"}
          />
          <g fill="#237456">
            <path d="M47 99Q5 93 13 51Q50 55 47 99ZM45 99Q32 40 62 33Q78 62 45 99Z" />
            <path fill="#57945c" d="M46 100Q53 70 85 68Q82 101 46 100Z" />
          </g>
          <path d="M28 97H68L61 129H35Z" fill="#bf6041" />
          <path d="M269 104v24M312 104v24" stroke="#36263b" strokeWidth="5" />
          <ellipse cx="290" cy="104" rx="43" ry="7" fill="#8d4b35" />
          <path d="M284 91h13v11h-13ZM295 92q12 3 0 7" stroke="#fff0db" strokeWidth="2" fill="#fff0db" />
          <g style={{ ...fade, opacity: +lamp }}>
            <ellipse cx="292" cy="73" rx="89" ry="76" fill={`url(#${glow})`} />
            <path d="M272 48h40l38 69H234Z" fill="#ffdf80" opacity=".26" />
            <ellipse cx="292" cy="116" rx="58" ry="9" fill="#ffdb86" opacity=".5" />
          </g>
          <path d="M292 0v27" stroke="#312d40" strokeWidth="3" />
          <circle cx="292" cy="47" r="9" fill={lamp ? "#fff9d4" : "#737083"} />
          <path d="M264 46a28 22 0 0 1 56 0Z" fill="#3b3343" />
          <ellipse cx="292" cy="46" rx="28" ry="3" fill={lamp ? "#fff09e" : "#272039"} />
          <path d="M145 0v21" stroke="#463242" strokeWidth="4" />
          <g transform="translate(145 21) scale(1 .29)">
            <g
              style={{
                animationName: ms ? "fc-room-spin" : "none",
                animationDuration: "1.4s",
                animationTimingFunction: "linear",
                animationIterationCount: "infinite",
                animationPlayState: inView && fan ? "running" : "paused",
              }}
            >
              {[0, 120, 240].map((angle) => (
                <path
                  key={angle}
                  transform={`rotate(${angle})`}
                  d="M0-4 51-11Q65-11 65 3L62 9 0 4Z"
                  fill="#49313d"
                />
              ))}
            </g>
          </g>
          <ellipse cx="145" cy="22" rx="11" ry="5" fill="#704540" />
        </svg>
        <output className="absolute top-2 left-2 rounded-full bg-black/55 px-2 py-1 text-[11px] font-semibold text-white">
          {labels[active]}
        </output>
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1" style={{ padding: compact ? 9 : 14 }}>
        {labels.slice(0, 2).map((label, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={active === i}
            className="rounded-xl text-xs font-semibold focus-visible:outline-2"
            style={{
              height: compact ? 32 : 38,
              background: active === i ? tone("#213d58", "#e6f3ff") : tone("#eceef2", "#414249"),
              color: active === i ? tone("#ffffff", "#112538") : "inherit",
            }}
            onClick={() => {
              daylight(!i);
              override(false);
              switches([!i, !i]);
            }}
          >
            {label}
          </button>
        ))}
        {[lamp, fan].map((on, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={on}
            className="flex items-center justify-center gap-2 rounded-xl text-xs font-semibold focus-visible:outline-2"
            style={{ height: compact ? 34 : 42 }}
            onClick={() => {
              override(true);
              switches(i ? [lamp, !fan] : [!lamp, fan]);
            }}
          >
            {(zh ? ["灯", "风扇"] : ["Lamp", "Fan"])[i]}
            <span
              aria-hidden
              className="block rounded-full p-0.5"
              style={{
                width: travel + 20,
                height: 20,
                background: on ? "#159679" : "#8792a180",
                transition: "background " + ms + "ms",
              }}
            >
              <span
                className="block size-4 rounded-full bg-white shadow-sm"
                style={{
                  transform: "translateX(" + (on ? travel : 0) + "px)",
                  transition: "transform " + ms + "ms",
                }}
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
