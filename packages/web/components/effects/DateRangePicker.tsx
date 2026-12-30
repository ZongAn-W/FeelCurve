"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { accent } from "./interaction-tools";
import { Key, box, tint } from "./control-parts";

export function DateRangePicker({
  zh,
  radius,
  duration,
}: {
  zh: boolean;
  radius: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [start, setStart] = useState<number | null>(null),
    [end, setEnd] = useState<number | null>(null);
  const low = Math.min(start ?? 0, end ?? start ?? 0),
    high = Math.max(start ?? 0, end ?? start ?? 0);
  return (
    <div style={box}>
      <output>
        {!start
          ? zh
            ? "选择起始日"
            : "Pick a start date"
          : !end
            ? zh
              ? "选择结束日"
              : "Pick an end date"
            : zh
              ? "共 " + (high - low + 1) + " 天"
              : high - low + 1 + (low === high ? " day" : " days")}
      </output>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7,1fr)",
          width: "100%",
          position: "relative",
        }}
      >
        <span
          style={{
            position: "absolute",
            insetBlock: 2,
            left: ((low - 1) * 100) / 7 + "%",
            width: start ? ((high - low + 1) * 100) / 7 + "%" : 0,
            background: tint,
            borderRadius: radius,
            transition: "all " + ms + "ms",
          }}
        />
        {Array.from({ length: 7 }, (_, n) => n + 1).map((i) => (
          <Key
            key={i}
            aria-pressed={i >= low && i <= high}
            style={{
              minWidth: 0,
              borderRadius: radius,
              background: i === start || i === end ? accent : "transparent",
              color: i === start || i === end ? "white" : "inherit",
            }}
            onClick={() => {
              if (!start || end) {
                setStart(i);
                setEnd(null);
              } else setEnd(i);
            }}
          >
            {i}
          </Key>
        ))}
      </div>
    </div>
  );
}
