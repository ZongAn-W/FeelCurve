"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Key, Choices, Reveal, box } from "./control-parts";

export function MultiStepForm({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [step, go] = useState(0),
    [dir, set] = useState(1),
    [answers, choose] = useState([0, 0]);
  const groups = zh
    ? [
        ["向东", "向西"],
        ["木材", "石材"],
      ]
    : [
        ["East", "West"],
        ["Wood", "Stone"],
      ];
  return (
    <div style={box}>
      <output>{step + 1} / 3</output>
      <Reveal key={step} ms={ms} distance={0} x={dir * travel}>
        {step === 2 ? (
          <b>{groups.map((g, i) => g[answers[i]]).join(" · ")}</b>
        ) : (
          <Choices
            labels={groups[step]}
            value={answers[step]}
            change={(i) => choose(answers.map((a, j) => (step === j ? i : a)))}
            ms={ms}
          />
        )}
      </Reveal>
      <div style={row}>
        <Key
          disabled={step === 0}
          onClick={() => {
            set(-1);
            go(step - 1);
          }}
        >
          {zh ? "返回" : "Back"}
        </Key>
        <Key
          disabled={step === 2}
          onClick={() => {
            set(1);
            go(step + 1);
          }}
        >
          {zh ? "下一步" : "Next"}
        </Key>
      </div>
    </div>
  );
}
