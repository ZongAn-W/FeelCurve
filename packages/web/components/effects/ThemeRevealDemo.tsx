"use client";

import { useEffect, useState } from "react";
import {
  ThemeReveal,
  type ThemeRevealTheme,
} from "@/components/effects/ThemeReveal";
import { THEME_REVEAL as C } from "@/content/effects/theme-reveal/constants";
import { readBool, readNumber, type Params } from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

const STAGE_CSS = `
.tr-stage {
  --tr-bg: #0b0d10;
  --tr-bg-2: #101318;
  --tr-panel: #12151a;
  --tr-line: rgba(237, 238, 240, 0.10);
  --tr-ink: #edeef0;
  --tr-muted: #9a9ca1;
  --tr-accent: #c9f45a;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 210px;
  overflow: hidden;
  border: 1px solid var(--tr-line);
  border-radius: 20px;
  box-shadow: 0 6px 16px rgb(0 0 0 / 14%);
  background:
    radial-gradient(120% 90% at 12% 0%, var(--tr-bg-2), transparent 68%),
    var(--tr-bg);
  color: var(--tr-ink);
}
.tr-stage[data-theme="light"] {
  --tr-bg: #f2f3ec;
  --tr-bg-2: #e8eade;
  --tr-panel: #ffffff;
  --tr-line: rgba(25, 28, 24, 0.12);
  --tr-ink: #171a17;
  --tr-muted: #5c615a;
  --tr-accent: #4f6b00;
}
.tr-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
  padding: 18px 16px;
}
.tr-title {
  margin: 0;
  color: var(--tr-ink);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.15;
}
.tr-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.tr-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  height: 48px;
  padding: 8px;
  border: 1px solid var(--tr-line);
  border-radius: 10px;
  background: var(--tr-panel);
}
.tr-card span { display: block; height: 4px; border-radius: 2px; background: var(--tr-line); }
.tr-card span:first-child { width: 58%; background: var(--tr-accent); opacity: 0.85; }
.tr-card span:last-child { width: 78%; }
.tr-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 14px;
  border-top: 1px solid var(--tr-line);
}
.tr-foot button {
  padding-inline: 12px;
  border: 1px solid var(--tr-line);
  font-size: 12px;
}
.tr-state {
  color: var(--tr-muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.tr-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: 1px solid rgba(237, 238, 240, 0.10);
  border-radius: 999px;
  background: rgba(237, 238, 240, 0.06);
  color: var(--color-muted);
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
}
.tr-chip[data-view-transitions="no"] { color: var(--color-ink); }
`;

type ThemeRevealDemoProps = {
  params: Params;
  locale: Locale;
  stageTheme?: ThemeRevealTheme;
};

export function ThemeRevealDemo(props: ThemeRevealDemoProps) {
  return <ThemePreview key={props.stageTheme} {...props} />;
}

function ThemePreview({ params, locale, stageTheme = C.themes.dark }: ThemeRevealDemoProps) {
  const zh = locale === "zh";
  const duration = readNumber(params, "duration", C.defaults.duration);
  const fromClick = readBool(params, "fromClick", C.defaults.fromClick);
  const fade = readBool(params, "fade", C.defaults.fade);
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const [theme, setTheme] = useState<ThemeRevealTheme>(stageTheme);
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    setSupported(
      typeof document !== "undefined" &&
        typeof document.startViewTransition === "function",
    );
  }, []);

  const supportLabel =
    supported === null
      ? zh
        ? "检测中…"
        : "checking…"
      : supported
        ? zh
          ? "支持"
          : "supported"
        : zh
          ? fade
            ? "不支持 · 120ms 淡入"
            : "不支持 · 直接切换"
          : fade
            ? "unsupported · 120ms fade"
            : "unsupported · instant";

  return (
    <div data-demo="theme-reveal" className="w-[360px] max-w-full">
      <style>{STAGE_CSS}</style>
      <div
        className="tr-stage"
        ref={setStage}
        data-stage="theme-reveal"
        data-theme={theme}
      >
        <div className="tr-body">
          <h3 className="tr-title">{zh ? "我的项目" : "My projects"}</h3>
          <div className="tr-cards" aria-hidden="true">
            <span className="tr-card">
              <span />
              <span />
              <span />
            </span>
            <span className="tr-card">
              <span />
              <span />
              <span />
            </span>
            <span className="tr-card">
              <span />
              <span />
              <span />
            </span>
          </div>
        </div>

        <div className="tr-foot">
          <ThemeReveal
            target={stage}
            viewTransitionName="theme-reveal-stage"
            duration={duration}
            fromClick={fromClick}
            fade={fade}
            storageKey="theme-reveal-demo"
            label={zh ? "切换主题" : "Toggle theme"}
            onThemeChange={setTheme}
          />
          <span className="tr-state" aria-live="polite">
            {theme === C.themes.dark
              ? zh
                ? "暗色"
                : "Dark"
              : zh
                ? "亮色"
                : "Light"}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 [[data-effect-card]_&]:hidden">
        <span className="tr-chip" data-view-transitions={supported ? "yes" : supported === false ? "no" : "checking"}>
          {"View Transitions: "}
          {supportLabel}
        </span>
      </div>
    </div>
  );
}
