"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DragStepperDemo } from "@/components/effects/DragStepperDemo";
import { useLocale } from "@/components/providers/Providers";
import { SiteFooter } from "@/components/site/SiteFooter";
import { TopBar } from "@/components/site/TopBar";
import { BrandMark } from "@/components/ui/BrandMark";
import { dragStepperSpec } from "@/content/effects/drag-stepper/spec";
import { writeTextToClipboard } from "@/lib/clipboard";
import { buildEffectPath } from "@/lib/effect-url";
import { clients, clientSettings, installInstructions, setupOrigin, toolNames } from "@/lib/mcp/setup";
import { SITE_URL } from "@/lib/site-info";
import styles from "./McpSetup.module.css";

function CopyButton({ value, label, primary = false }: { value: string; label: string; primary?: boolean }) {
  const { t: { mcp } } = useLocale();
  const [result, setResult] = useState<boolean | null>(null);

  useEffect(() => {
    if (result === null) return;
    const timer = setTimeout(() => setResult(null), result ? 2000 : 4500);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <button type="button" className={primary ? styles.primary : styles.copy}
      onClick={async () => setResult(await writeTextToClipboard(value))}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        {result ? <path d="m2 8 4 4 8-8" /> : <>
          <rect x="5.5" y="5.5" width="9" height="9" rx="2" />
          <path d="M10.5 3.5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2" />
        </>}
      </svg>
      <span aria-live="polite">{result === null ? label : result ? mcp.copied : mcp.retry}</span>
    </button>
  );
}

function ConnectionGraphic() {
  return (
    <div aria-hidden className={styles.graphic}>
      <BrandMark size={66} />
      <svg className={styles.waves} viewBox="0 0 320 160" fill="none" preserveAspectRatio="none">
        {Array.from({ length: 15 }, (_, i) => {
          const height = i * 12 - 84;
          return <path key={i} d={`M0 80 C80 80 88 ${80 + height} 160 80 S240 80 320 80`}
            opacity={0.22 + (7 - Math.abs(i - 7)) * 0.09} stroke="currentColor" strokeWidth="1.5" />;
        })}
        <path className={styles.signal} d="M0 80 C80 80 88 8 160 80 S240 80 320 80" />
      </svg>
      <svg className={styles.terminal} viewBox="0 0 64 64" fill="none">
        <path d="m16 20 12 12-12 12m16 0h16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Connect() {
  const { locale, t: { mcp } } = useLocale();
  const [origin, setOrigin] = useState<string>(SITE_URL);
  const [manual, setManual] = useState(false);
  const [client, setClient] = useState<typeof clients[number] | "other">("Codex");
  useEffect(() => setOrigin(setupOrigin(window.location.origin)), []);

  const endpoint = origin + "/mcp";
  const guide = origin + (locale === "en" ? "/mcp.md?lang=en" : "/mcp.md");
  const install = guide + (locale === "en" ? "&" : "?") + "setup=1";
  const settings = clientSettings(endpoint);
  const prompt = mcp.setup.replace("{guide}", install).replace("{url}", endpoint);
  const config = client === "other" ? endpoint : settings[client];
  const isCursor = client === "Cursor";

  return (
    <section className={styles.connect} aria-labelledby="connect">
      <div className={styles.heading}>
        <h2 id="connect">{mcp.title}</h2>
        <div className={styles.switch} role="group" aria-label={mcp.mode}>
          <button type="button" aria-pressed={!manual} onClick={() => setManual(false)}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3.5A2.5 2.5 0 0 1 5.5 1H13v11h-7.5A2.5 2.5 0 0 0 3 14.5v-11Z" /><path d="M5.5 12A2.5 2.5 0 0 0 3 14.5m3.5-10H10" />
            </svg>
            {mcp.agent}
          </button>
          <button type="button" aria-pressed={manual} onClick={() => setManual(true)}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <path d="M2 4h4m4 0h4M2 12h7m4 0h1" /><circle cx="8" cy="4" r="2" /><circle cx="11" cy="12" r="2" />
            </svg>
            {mcp.manual}
          </button>
        </div>
      </div>
      <div className={styles.panel}>
        <div className={styles.setup}>
          <h3><span>1</span>{manual ? mcp.select : mcp.send}</h3>
          {manual ? (
            <>
              <div role="group" className={styles.clients} aria-label={mcp.select}>
                {[...clients, "other" as const].map(name => (
                  <button type="button" key={name} aria-pressed={client === name} onClick={() => setClient(name)}>
                    {name === "other" ? mcp.other : name}
                  </button>
                ))}
              </div>
              <p className={styles.hint}>{isCursor ? mcp.cursor : client === "other" ? mcp.http : mcp.terminal}</p>
              <pre className={styles.snippet}><code>{config}</code></pre>
              <CopyButton key={config} primary value={config}
                label={isCursor ? mcp.copyConfig : client === "other" ? mcp.copyUrl : mcp.copyCommand} />
            </>
          ) : (
            <>
              <p className={styles.snippet}>{prompt}</p>
              <div className={styles.actions}>
                <CopyButton primary value={prompt} label={mcp.copySetup} />
                <CopyButton value={installInstructions(locale, origin)} label={mcp.copyAll} />
              </div>
              <p className={styles.hint}>{mcp.fallback} <a href={install} target="_blank" rel="noopener noreferrer">Markdown ↗</a></p>
            </>
          )}
        </div>
        <div className={styles.example}>
          <h3><span>2</span>{mcp.try}</h3>
          <p>{mcp.example}</p>
          <CopyButton value={mcp.example} label={mcp.copyExample} />
          <details>
            <summary>{mcp.trouble}</summary>
            <p className={styles.hint}>{mcp.fix}</p>
          </details>
        </div>
        <div className={styles.address}>
          <span>{origin === SITE_URL ? mcp.endpoint : mcp.local}</span>
          <code>{endpoint}</code>
          <CopyButton label={mcp.copyUrl} value={endpoint} />
          <a href={guide} target="_blank" rel="noopener noreferrer">{mcp.guide} ↗</a>
        </div>
      </div>
    </section>
  );
}

const params = { distance: 24, step: 2, returnMs: 300 };

function Walkthrough() {
  const { locale, t: { mcp } } = useLocale();
  const href = buildEffectPath("/effects/" + dragStepperSpec.slug, dragStepperSpec, {
    params, stack: "auto", variant: "retrofit", promptLang: locale,
  });
  return (
    <section className={styles.walkthrough} aria-labelledby="walkthrough">
      <div>
        <h2 id="walkthrough">{mcp.flow}</h2>
        <p className={styles.task}>{mcp.task}</p>
        <ol className={styles.steps}>
          <li><code>{toolNames.search}</code><p>{mcp.find}</p></li>
          <li><code>{toolNames.detail}</code><p>{mcp.check}</p></li>
          <li><code>{toolNames.prompt}</code><p>{mcp.result}</p></li>
        </ol>
      </div>
      <div className={styles.stage}>
        <p>{mcp.drag}</p>
        <DragStepperDemo params={params} locale={locale} />
        <Link href={href}>{mcp.preview} →</Link>
      </div>
    </section>
  );
}

export function McpSetup() {
  const { t: { mcp } } = useLocale();
  return (
    <>
      <TopBar />
      <main className={`shell ${styles.page}`}>
        <div className={styles.hero}>
          <div>
            <h1>FeelCurve{" "}<span>MCP</span></h1>
            <p>{mcp.intro}</p>
            <ul className={styles.supported}>
              {clients.map(name => <li key={name}>{name}</li>)}
            </ul>
          </div>
          <ConnectionGraphic />
        </div>
        <Connect />
        <Walkthrough />
      </main>
      <SiteFooter />
    </>
  );
}
