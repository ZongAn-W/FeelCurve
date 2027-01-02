"use client";

import { useState } from "react";
import type { Locale } from "../../lib/i18n";
import {
  readBool,
  readNumber,
  type Params,
} from "../../content/effects/types";
import { SUBMIT } from "../../content/effects/submit-button/constants";
import { SubmitButton } from "./SubmitButton";

export type SubmitButtonDemoProps = {
  params: Params;
  locale: Locale;
  compact?: boolean;
  stageTheme?: "light" | "dark";
};

export function SubmitButtonDemo({
  params,
  locale,
  compact = false,
  stageTheme,
}: SubmitButtonDemoProps) {
  const zh = locale === "zh";
  const [simulateError, setSimulateError] = useState(false);
  const [lastResult, setLastResult] = useState<"success" | "error" | null>(null);

  const shrinkMs = readNumber(params, "shrinkMs", SUBMIT.defaults.shrinkMs);
  const checkMs = readNumber(params, "checkMs", SUBMIT.defaults.checkMs);
  const bounceMs = readNumber(params, "bounceMs", SUBMIT.defaults.bounceMs);
  const successMs = readNumber(params, "successMs", SUBMIT.defaults.successMs);
  const breathe = readBool(params, "breathe", SUBMIT.defaults.breathe);

  return (
    <div
      data-demo="submit-button"
      className={
        compact
          ? "relative mx-auto flex w-full max-w-[300px] flex-col items-center justify-center gap-4 px-4 py-4"
          : "relative mx-auto flex min-h-[280px] w-full max-w-[360px] flex-col items-center justify-center gap-7 px-4 py-10"
      }
    >
      <div className="relative flex flex-col items-center gap-3">
        <SubmitButton
          locale={locale}
          light={stageTheme === "light"}
          shrinkMs={shrinkMs}
          checkMs={checkMs}
          bounceMs={bounceMs}
          successMs={successMs}
          breathe={breathe}
          simulateError={simulateError}
          onSettled={setLastResult}
        />
        {!compact && bounceMs > successMs && (
          <p className="text-center text-xs text-muted">
            {zh ? "回弹时长受成功停留时间限制" : "The success hold limits the bounce duration."}
          </p>
        )}
      </div>

      {!compact && (
        <div className="relative flex flex-col items-center gap-3 text-[11px]">
          <label className="flex cursor-pointer select-none items-center gap-2.5 text-muted">
            <span>{zh ? "模拟提交失败" : "Simulate failure"}</span>
            <input
              type="checkbox"
              role="switch"
              checked={simulateError}
              onChange={(event) => {
                setSimulateError(event.target.checked);
                setLastResult(null);
              }}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="relative h-[18px] w-[32px] rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
              style={{ backgroundColor: simulateError ? "#ca443b" : "light-dark(#747c8b, #606875)" }}
            >
              <span
                className={`absolute left-[3px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white transition-transform ${
                  simulateError ? "translate-x-[14px]" : "translate-x-0"
                }`}
              />
            </span>
          </label>

          <p className="text-xs text-muted" aria-live="polite">
            {lastResult === "success"
              ? zh
                ? "上次结果：成功"
                : "Last result: success"
              : lastResult === "error"
                ? zh
                  ? "上次结果：失败"
                  : "Last result: failure"
                : zh
                  ? "上次结果：等待提交"
                  : "Last result: waiting"}
          </p>
        </div>
      )}
    </div>
  );
}
