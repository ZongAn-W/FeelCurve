"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LikeBurstDemo } from "@/components/effects/LikeBurstDemo";
import { useLocale } from "@/components/providers/Providers";
import { SiteFooter } from "@/components/site/SiteFooter";
import { BrandMark } from "@/components/ui/BrandMark";
import { CopyButton } from "@/components/ui/CopyButton";
import { BURST } from "@/content/effects/like-burst/constants";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { likeBurstSpec } from "@/content/effects/like-burst/spec";
import { buildEffectPath } from "@/lib/effect-url";
import { clients, clientSettings, installInstructions, setupOrigin, toolNames } from "@/lib/mcp/setup";
import { SITE_URL } from "@/lib/site-info";
import styles from "./McpSetup.module.css";

function Copy({ text, label, primary = false }: { text: string; label: string; primary?: boolean }) {
  const { locale, t: { mcp } } = useLocale();
  return (
    <CopyButton
      key={locale + text}
      text={text}
      label={label}
      copiedLabel={mcp.copied}
      failedLabel={mcp.retry}
      variant={primary ? "primary" : "ghost"}
      className={primary ? styles.primary : styles.copy}
    />
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 12 12 4M4 4h8v8" />
    </svg>
  );
}

function Connect({ origin, guide }: { origin: string; guide: string }) {
  const { locale, t: { mcp, nav } } = useLocale();
  const [manual, setManual] = useState(false);
  const [client, setClient] = useState<typeof clients[number] | "other">("Codex");
  const endpoint = origin + "/mcp";
  const addressLabel = origin === SITE_URL ? mcp.endpoint : mcp.local;
  const install = guide + (locale === "en" ? "&" : "?") + "setup=1";
  const prompt = mcp.setup.replace("{guide}", install).replace("{url}", endpoint);
  const config = client === "other" ? endpoint : clientSettings(endpoint)[client];
  const isCursor = client === "Cursor";

  return (
    <section className={styles.panel} aria-labelledby="connect">
      <h2 id="connect">{nav.mcp}</h2>
      <div className={styles.switch} role="group" aria-label={mcp.mode}>
        <button type="button" aria-pressed={!manual} onClick={() => setManual(false)}>
          <svg aria-hidden width="17" height="17" viewBox="0 0 18 18" fill="none"
            stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M7 2c.6 4.2 1.8 5.4 6 6-4.2.6-5.4 1.8-6 6-.6-4.2-1.8-5.4-6-6 4.2-.6 5.4-1.8 6-6Z" />
            <path d="M14 11v6m-3-3h6" />
          </svg>
          {mcp.agent}
        </button>
        <button type="button" aria-pressed={manual} onClick={() => setManual(true)}>
          <svg aria-hidden width="17" height="17" viewBox="0 0 18 18" fill="none"
            stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1.5" y="2.5" width="15" height="13" rx="2.5" />
            <path d="m5 6 3 3-3 3m5 0h3" />
          </svg>
          {mcp.manual}
        </button>
      </div>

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
          <div className={styles.config}>
            <div className={styles.toolbar}>
              <code>{isCursor ? ".cursor/mcp.json" : client === "other" ? addressLabel : client}</code>
              <Copy primary text={config} label={isCursor ? mcp.copyConfig : client === "other" ? mcp.copyUrl : mcp.copyCommand} />
            </div>
            <pre tabIndex={0}><code>{config}</code></pre>
          </div>
        </>
      ) : (
        <>
          <p className={styles.hint}>{mcp.send}</p>
          <p className={styles.prompt}>{prompt}</p>
          <Copy primary text={prompt} label={mcp.copySetup} />
          <div className={styles.fallback}>
            <span>{mcp.fallback}</span>
            <Copy text={installInstructions(locale, origin)} label={mcp.copyAll} />
            <a href={install} target="_blank" rel="noopener noreferrer">Markdown <Arrow /></a>
          </div>
        </>
      )}

      {(!manual || client !== "other") && (
        <div className={styles.footer}>
          <div className={styles.address}>
            <span>{addressLabel}</span>
            <code>{endpoint}</code>
          </div>
          <Copy text={endpoint} label={mcp.copyUrl} />
        </div>
      )}
    </section>
  );
}

const params = { ...BURST, radius: 64 };

function Conversation() {
  const { locale, t: { mcp } } = useLocale();
  const showPreview=useCatalog().modules.some(m=>m.spec.slug===likeBurstSpec.slug);
  const href = buildEffectPath("/effects/" + likeBurstSpec.slug, likeBurstSpec, {
    params, stack: "auto", variant: "retrofit", promptLang: locale,
  });

  return (
    <section className={styles.panel} aria-labelledby="conversation">
      <h2 id="conversation">{mcp.conversation}</h2>
      <p className={styles.question}>
        <span className="sr-only">{mcp.you} </span>{mcp.example}
      </p>
      <div className={styles.assistant}><BrandMark size={22} />{mcp.assistant}</div>
      <p className={styles.answer}>{mcp.answer}</p>
      <div className={styles.stage}>
        <LikeBurstDemo params={params} locale={locale} />
        {showPreview&&<Link href={href}>{mcp.preview}<Arrow /></Link>}
      </div>
      <div className={styles.footer}>
        <span>{mcp.try}</span>
        <Copy text={mcp.example} label={mcp.copyExample} />
      </div>
    </section>
  );
}

function Tools({ guide }: { guide: string }) {
  const { t: { mcp } } = useLocale();
  return (
    <section className={styles.tools} aria-labelledby="tools">
      <h2 id="tools">{mcp.tools}</h2>
      <dl>
        <div><dt><code>{toolNames.search}</code></dt><dd>{mcp.find}</dd></div>
        <div><dt><code>{toolNames.detail}</code></dt><dd>{mcp.check}</dd></div>
        <div><dt><code>{toolNames.prompt}</code></dt><dd>{mcp.result}</dd></div>
      </dl>
      <div className={styles.help}>
        <details>
          <summary>{mcp.trouble}</summary>
          <p>{mcp.fix}</p>
        </details>
        <a href={guide} target="_blank" rel="noopener noreferrer">{mcp.guide}<Arrow /></a>
      </div>
    </section>
  );
}

export function McpSetup() {
  const { locale, t: { mcp } } = useLocale();
  const [origin, setOrigin] = useState<string>(SITE_URL);
  useEffect(() => setOrigin(setupOrigin(window.location.origin)), []);
  const guide = origin + (locale === "en" ? "/mcp.md?lang=en" : "/mcp.md");

  return (
    <>
      <main className={`shell ${styles.page}`}>
        <header className={styles.intro}>
          <h1>FeelCurve MCP</h1>
          <p>{mcp.lead} <span>{mcp.privacy}</span></p>
        </header>
        <div className={styles.columns}>
          <Connect origin={origin} guide={guide} />
          <Conversation />
        </div>
        <Tools guide={guide} />
      </main>
      <SiteFooter />
    </>
  );
}
