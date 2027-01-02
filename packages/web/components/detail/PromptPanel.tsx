"use client";

import { useId, useMemo, useRef, type KeyboardEvent } from "react";
import { useLocale } from "@/components/providers/Providers";
import { promptStats } from "@/content/effects/shared/prompt";
import type { EffectModule } from "@/content/effects/types";
import type { EffectPageState } from "@/lib/effect-url";
import type { SourceDependencies } from "@/lib/source-dependencies";
import { ExportMenu } from "./ExportMenu";
import { CopyButton } from "@/components/ui/CopyButton";
import type { CopyAnalytics } from "@/lib/analytics";
import styles from "./PromptPanel.module.css";

type PromptPanelProps = {
  module: EffectModule;
  state: EffectPageState;
  dependencies: SourceDependencies;
  demoSourceCode: string;
  prompt: string;
  existingSource: string;
  onExistingSourceChange: (source: string) => void;
  tab: "prompt" | "source";
  onTabChange: (tab: "prompt" | "source") => void;
  analytics?: CopyAnalytics;
  lockedReason?: string;
};

type Tab = "prompt" | "source";
const TABS: Tab[] = ["prompt", "source"];

function highlightNumbers(segment: string, keyPrefix: string) {
  const pattern =
    /((?:(?:刚度|阻尼|质量|stiffness|damping|mass)\s+)\d+(?:\.\d+)?|\b\d+\.\d+(?:px|ms|s|deg|%|rem|em|×|x)?\b|\b\d+(?:px|ms|s|deg|%|rem|em|×)\b)/gi;
  const tokens = segment.split(pattern);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    const prefixMatch = /^(刚度\s+|阻尼\s+|质量\s+|stiffness\s+|damping\s+|mass\s+)(\d+(?:\.\d+)?)$/i.exec(
      tok,
    );
    if (prefixMatch) {
      return (
        <span key={`${keyPrefix}-p-${i}`}>
          {prefixMatch[1]}
          <span className="prompt-num">{prefixMatch[2]}</span>
        </span>
      );
    }
    if (/^(?:\d+\.\d+(?:px|ms|s|deg|%|rem|em|×|x)?|\d+(?:px|ms|s|deg|%|rem|em|×))$/i.test(tok)) {
      return (
        <span key={`${keyPrefix}-n-${i}`} className="prompt-num">
          {tok}
        </span>
      );
    }
    return <span key={`${keyPrefix}-t-${i}`}>{tok}</span>;
  });
}

function Inline(line: string) {
  const parts = line.split(/(`[^`]+`)/g);
  return parts.map((part, index) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code key={index} className="prompt-inline-code">
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={index}>{highlightNumbers(part, String(index))}</span>
    ),
  );
}

type PromptBlock = { kind: "text"; lines: string[] } | { kind: "code"; lang: string; code: string };

function parsePrompt(text: string): PromptBlock[] {
  const lines = text.split("\n");
  const blocks: PromptBlock[] = [];
  let textLines: string[] = [];
  const flushText = () => {
    if (textLines.length === 0) return;
    blocks.push({ kind: "text", lines: textLines });
    textLines = [];
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const fence = /^(`{3,})(.*)$/.exec(line);
    if (fence) {
      flushText();
      const marker = fence[1];
      const lang = fence[2].trim();
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith(marker)) {
        code.push(lines[index]);
        index += 1;
      }
      blocks.push({ kind: "code", lang, code: code.join("\n") });
      continue;
    }
    textLines.push(line);
  }
  flushText();
  return blocks;
}

function PromptBody({ text }: { text: string }) {
  const blocks = parsePrompt(text);
  return (
    <div className={`prompt-body ${styles.promptBody}`}>
      {blocks.map((block, blockIndex) => {
        if (block.kind === "code") {
          return (
            <pre
              key={`code-${blockIndex}`}
              data-prompt-code={block.lang || "text"}
              className={styles.codeBlock}
            >
              {block.code}
            </pre>
          );
        }
        return block.lines.map((line, lineIndex) => {
          const key = `${blockIndex}-${lineIndex}`;
          if (line.startsWith("## ")) {
            return (
              <p key={key} className={styles.promptHeading}>
                {line.slice(3)}
              </p>
            );
          }
          if (line.trim().length === 0) {
            return <p key={key} className={styles.blankLine} aria-hidden="true" />;
          }
          return <p key={key}>{Inline(line)}</p>;
        });
      })}
    </div>
  );
}

export function PromptPanel({
  module,
  state,
  dependencies,
  demoSourceCode,
  prompt,
  existingSource,
  onExistingSourceChange,
  tab,
  onTabChange,
  analytics,
  lockedReason,
}: PromptPanelProps) {
  const { locale, t } = useLocale();
  const spec = module.spec;
  const baseId = useId();
  const sourceInputId = useId();
  const sourceHintId = useId();
  const sourceInputRef = useRef<HTMLTextAreaElement>(null);
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const stats = useMemo(() => promptStats(prompt), [prompt]);
  const hasExistingSource = existingSource.trim().length > 0;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, current: Tab) {
    const index = TABS.indexOf(current);
    let next: Tab;
    if (event.key === "ArrowRight") next = TABS[(index + 1) % TABS.length];
    else if (event.key === "ArrowLeft") next = TABS[(index + TABS.length - 1) % TABS.length];
    else if (event.key === "Home") next = TABS[0];
    else if (event.key === "End") next = TABS[TABS.length - 1];
    else return;
    event.preventDefault();
    onTabChange(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section
      id="effect-output"
      className={styles.panel}
      aria-label={locale === "zh" ? "提示词与源码" : "Prompt and source"}
    >
      <header className={styles.header}>
        <div
          role="tablist"
          aria-label={locale === "zh" ? "查看提示词或源码" : "View prompt or source"}
          className={styles.tabs}
        >
          {TABS.map((item) => (
            <button
              key={item}
              ref={(element) => {
                tabRefs.current[item] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item}`}
              aria-controls={`${baseId}-panel-${item}`}
              aria-selected={tab === item}
              tabIndex={tab === item ? 0 : -1}
              onClick={() => onTabChange(item)}
              onKeyDown={(event) => handleTabKeyDown(event, item)}
            >
              {item === "prompt" ? t.detail.prompt : t.detail.source}
            </button>
          ))}
        </div>

        <div className={styles.actions}>
          {tab === "prompt" && (
            <ExportMenu
              module={module}
              state={state}
              hasSource={hasExistingSource}
              disabled={Boolean(lockedReason)}
            />
          )}
          <CopyButton
            key={tab}
            text={tab === "prompt" ? prompt : demoSourceCode}
            label={tab === "prompt" ? t.detail.copyPrompt : t.detail.copyCode}
            copiedLabel={t.detail.copied}
            failedLabel={t.toast.failed}
            variant="ghost"
            className={styles.copyButton}
            analytics={tab === "prompt" ? analytics : undefined}
            disabled={tab === "prompt" && Boolean(lockedReason)}
            disabledReason={lockedReason}
          />
        </div>
      </header>

      <div
        role="tabpanel"
        id={`${baseId}-panel-prompt`}
        aria-labelledby={`${baseId}-tab-prompt`}
        hidden={tab !== "prompt"}
      >
        {state.variant === "retrofit" && (
          <div
            className={styles.retrofit}
            data-retrofit-source-state={hasExistingSource ? "filled" : "empty"}
          >
            <div className={styles.retrofitHeading}>
              <label htmlFor={sourceInputId}>{t.detail.retrofitSource}</label>
              <div className={styles.sourceActions}>
                <span>
                  {existingSource.length.toLocaleString()} {t.detail.retrofitSourceChars}
                </span>
                {existingSource.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onExistingSourceChange("");
                      sourceInputRef.current?.focus();
                    }}
                  >
                    {t.detail.retrofitSourceClear}
                  </button>
                )}
              </div>
            </div>
            <textarea
              ref={sourceInputRef}
              id={sourceInputId}
              data-retrofit-source
              autoComplete="off"
              value={existingSource}
              onChange={(event) => onExistingSourceChange(event.target.value)}
              rows={5}
              spellCheck={false}
              aria-describedby={sourceHintId}
              placeholder={t.detail.retrofitSourcePlaceholder}
            />
            <p id={sourceHintId}>{t.detail.retrofitSourceHint}</p>
            <p className={hasExistingSource ? styles.sourceReady : ""} role="status">
              {hasExistingSource ? t.detail.retrofitSourceReady : t.detail.retrofitSourceEmpty}
            </p>
          </div>
        )}
        <div
          className={`prompt-scroll ${styles.scroll}`}
          tabIndex={0}
          role="region"
          aria-label={locale === "zh" ? "完整提示词内容" : "Full prompt content"}
        >
          <PromptBody text={prompt} />
        </div>
        <footer className={styles.footer}>
          <span>{t.detail.promptNote}</span>
          <span className={styles.stats}>
            {stats.chars.toLocaleString()} {t.detail.statsChars} ·{" "}
            {locale === "zh"
              ? `约 ${stats.tokens.toLocaleString()} ${t.detail.statsTokens}`
              : `~${stats.tokens.toLocaleString()} ${t.detail.statsTokens}`}{" "}
            · {stats.lines} {t.detail.statsLines}
          </span>
        </footer>
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel-source`}
        aria-labelledby={`${baseId}-tab-source`}
        hidden={tab !== "source"}
      >
        <details className={styles.dependencies}>
          <summary>
            {t.detail.demoDependencies}
            <code>{spec.sourcePath}</code>
          </summary>
          {dependencies.packageInfo ? (
            <>
              <p>
                {dependencies.packageInfo.runtime === "react" ? "React" : "DOM"} · v
                {dependencies.packageInfo.version}
              </p>
              <dl>
                <dt>{locale === "zh" ? "演示入口" : "Demo entry"}</dt>
                <dd>{dependencies.packageInfo.entry}</dd>
                <dt>{locale === "zh" ? "包内依赖" : "Bundled libraries"}</dt>
                <dd>{Object.keys(dependencies.packageInfo.imports).join(", ") || t.detail.none}</dd>
              </dl>
            </>
          ) : (
            <>
              <p>{t.detail.demoStack}</p>
              <dl>
                <dt>{t.detail.directFiles}</dt>
                <dd>{dependencies.direct.join(", ") || t.detail.none}</dd>
                <dt>{t.detail.indirectFiles}</dt>
                <dd>{dependencies.indirect.join(", ") || t.detail.none}</dd>
                <dt>{t.detail.packages}</dt>
                <dd>{dependencies.packages.join(", ")}</dd>
                <dt>{t.detail.styles}</dt>
                <dd>
                  Tailwind CSS v4
                  {dependencies.theme && <p>{t.detail.themeStyles}</p>}
                  {dependencies.stageLight && <p>{t.detail.stageLight}</p>}
                </dd>
                {dependencies.alias && (
                  <>
                    <dt>{t.detail.alias}</dt>
                    <dd>{t.detail.aliasConfig}</dd>
                  </>
                )}
              </dl>
              {dependencies.localeType && <p>{t.detail.localeType}</p>}
            </>
          )}
        </details>
        <div
          className={`prompt-scroll ${styles.scroll}`}
          tabIndex={0}
          role="region"
          aria-label={t.detail.sourceTitle}
        >
          <pre className={styles.sourceCode}>{demoSourceCode}</pre>
        </div>
        <p className={styles.sourceNote}>
          {dependencies.packageInfo
            ? locale === "zh"
              ? "这里展示组件源码。完整文件和许可见下方的源码包。"
              : "This is the component source. Download the ZIP below for all files and license details."
            : t.detail.sourceNote}
        </p>
      </div>
    </section>
  );
}
