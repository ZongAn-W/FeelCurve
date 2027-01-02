"use client";

import { useEffect, useState, useMemo } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; typeMs: number; deleteMs: number; holdMs: number };
type Phase = "typing" | "full" | "deleting" | "waiting";

export function TypewriterDialog({ zh, typeMs, deleteMs, holdMs }: Props) {
  const reduced = useReducedMotion();
  const phrases = useMemo(() => zh
    ? ["这周末去哪儿？", "去海边看日落吧。", "好，下午四点见！"]
    : ["Plans for Saturday?", "Sunset at the beach?", "See you at four!"], [zh]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [text, setText] = useState("");
  const phrase = phrases[index];

  useEffect(() => {
    if (reduced) {
      setText(phrases[index]);
      setPhase("full");
      return;
    }
    if (phase === "typing") {
      if (text.length >= phrase.length) {
        setPhase("full");
        return;
      }
      const timer = window.setTimeout(() => setText(phrase.slice(0, text.length + 1)), typeMs);
      return () => window.clearTimeout(timer);
    }
    if (phase === "deleting") {
      if (text.length === 0) {
        setPhase("waiting");
        return;
      }
      const timer = window.setTimeout(() => setText((value) => value.slice(0, -1)), deleteMs);
      return () => window.clearTimeout(timer);
    }
    if (phase === "waiting") {
      const timer = window.setTimeout(() => {
        const next = (index + 1) % phrases.length;
        setIndex(next);
        setText("");
        setPhase("typing");
      }, holdMs);
      return () => window.clearTimeout(timer);
    }
  }, [phase, text, index, phrase, phrases, reduced, typeMs, deleteMs, holdMs]);
  useEffect(() => {
    if (!reduced) {
      setText("");
      setPhase("typing");
    }
  }, [zh, reduced]);
  const advance = () => {
    if (reduced) {
      const next = (index + 1) % phrases.length;
      setIndex(next);
      setText(phrases[next]);
      setPhase("full");
      return;
    }
    if (phase === "typing") {
      setText(phrase);
      setPhase("full");
      return;
    }
    if (phase === "full") setPhase("deleting");
  };
  const buttonLabel = phase === "typing" ? (zh ? "立即显示整句" : "Show the full sentence") : zh ? "切换到下一句" : "Move to the next phrase";
  return (
    <div className="w-full py-5">
      <div
        role="button"
        tabIndex={0}
        aria-label={`${zh ? "对话气泡" : "Dialog bubble"}, ${buttonLabel}`}
        className={`flex w-full cursor-pointer items-center rounded-[22px] rounded-bl-[5px] bg-[#bcecdf] px-4 text-[#133e37] shadow-sm ${focusRing}`}
        style={{ height: 76 }}
        onClick={advance}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            advance();
          }
        }}
      >
        <svg aria-hidden className="mr-3 size-10 shrink-0" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="20" fill="#167362"/>
          <path d="M14 14v4m12-4v4m-14 5q8 10 16 0" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
        <span className="min-w-0 flex-1 text-[15px] font-medium" aria-hidden>
          {text}
          <span
            aria-hidden
            className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 rounded-sm bg-[#167362]"
            style={{ animation: reduced ? "none" : "fc-caret-blink 900ms step-end infinite" }}
          />
        </span>
      </div>
      <div aria-hidden className="mt-4 flex justify-center gap-1.5">
        {phrases.map((line, i) => <span key={line} className={i === index ? "h-1.5 w-4 rounded-full bg-ink" : "size-1.5 rounded-full bg-muted/50"} />)}
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {phrase}
      </span>
      <style>{"@keyframes fc-caret-blink { 0%, 50% { opacity: 1; } 51%, 100% { opacity: 0; } }"}</style>
    </div>
  );
}
