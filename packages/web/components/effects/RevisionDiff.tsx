"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Choices, box } from "./control-parts";

export function RevisionDiff({
  zh,
  gap,
  duration,
}: {
  zh: boolean;
  gap: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  return (
    <div style={box}>
      <Choices
        labels={zh ? ["行内", "并排"] : ["Inline", "Side by side"]}
        value={n}
        change={set}
        ms={ms}
      />
      <div style={{ ...row, gap: n ? gap : 2, width: "100%", height: 72 }}>
        <del
          style={{
            background: "#f566702e",
            paddingInline: 3,
            borderRadius: 8,
            width: n ? "48%" : "41%",
            textAlign: "center",
            paddingBlock: n ? 22 : 6,
            transition: "all " + ms + "ms",
          }}
        >
          {zh ? "周一上线" : "Ship Mon"}
        </del>
        <ins
          style={{
            paddingInline: 3,
            borderRadius: 8,
            background: "#1abb932e",
            width: n ? "48%" : "41%",
            textAlign: "center",
            paddingBlock: n ? 22 : 6,
            transition: "all " + ms + "ms",
          }}
        >
          {zh ? "周五上线" : "Ship Fri"}
        </ins>
      </div>
    </div>
  );
}
