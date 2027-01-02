"use client";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type { EffectModule } from "@/content/effects/types";
import { frameDocument } from "@/lib/package-frame";
import { packageData } from "@/lib/catalog-package";
import { demoRuntimes } from "@/lib/demo-runtimes.generated";
import { packageAssetUrl } from "@/lib/package-assets";

const engines = new Map<string, Promise<string>>();
function runtime(version: string) {
  let engine = engines.get(version);
  if (engine) return engine;
  const entry = demoRuntimes[version as keyof typeof demoRuntimes];
  if (!entry) return Promise.reject(Error("RUNTIME_VERSION_UNAVAILABLE"));
  engine = fetch(entry.url, { cache: "force-cache", credentials: "omit" })
    .then(async (r) => {
      if (!r.ok) throw Error("Runtime unavailable");
      return r.text();
    })
    .catch((error) => {
      engines.delete(version);
      throw error;
    });
  engines.set(version, engine);
  return engine;
}
type Props = ComponentProps<EffectModule["Demo"]>;
export function Frame({
  slug,
  id,
  admin,
  params,
  locale,
  stageTheme,
  compact,
  preview,
  hold,
  onReplayClick,
  runtimeVersion,
  jsDigest,
  cssDigest,
}: Props & {
  slug: string;
  id: string;
  admin: boolean;
  runtimeVersion?: string;
  jsDigest?: string | null;
  cssDigest?: string | null;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [html, setHTML] = useState("");
  const [error, fail] = useState(false);
  const state = { params, locale, stageTheme: stageTheme ?? "dark", compact, preview, hold };
  const replayCallback = useRef(onReplayClick);
  useEffect(() => {
    replayCallback.current = onReplayClick;
  }, [onReplayClick]);
  const port = useRef<MessagePort | null>(null);
  useEffect(() => {
    port.current?.postMessage({ ...state, canReplay: !!onReplayClick });
  });
  useEffect(() => {
    let disposed = false;
    const artifact: Promise<{ js: string; css: string; runtime?: string }> =
      jsDigest && cssDigest && !admin
        ? Promise.all([
            fetch(packageAssetUrl(`${jsDigest}.js`), {
              cache: "force-cache",
              credentials: "omit",
            }),
            fetch(packageAssetUrl(`${cssDigest}.css`), {
              cache: "force-cache",
              credentials: "omit",
            }),
          ]).then(async ([js, css]) => {
            if (!js.ok || !css.ok) throw Error("PACKAGE_UNAVAILABLE");
            return { js: await js.text(), css: await css.text() };
          })
        : packageData(slug, id, admin).then((artifact) => ({
            js: artifact.js ?? "",
            css: artifact.css ?? "",
            runtime: admin ? artifact.info?.runtimeVersion : undefined,
          }));
    artifact
      .then(async (artifact) => {
        // Admin previews can be opened before metadata reaches the catalog
        // snapshot. The uploaded artifact's manifest is authoritative there.
        const version = runtimeVersion ?? artifact.runtime ?? "legacy-1";
        const react = await runtime(version);
        if (disposed) return;
        setHTML(frameDocument(react, artifact));
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
      port.current?.close();
    };
  }, [slug, id, admin, runtimeVersion, jsDigest, cssDigest]);
  if (error) return <span role="alert">{locale === "zh" ? "演示加载失败" : "Could not load the demo"}</span>;
  return html ? (
    <iframe
      title={slug}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      srcDoc={html}
      ref={ref}
      style={{
        width: "100%",
        height: "100%",
        minHeight: compact ? 120 : 240,
        border: 0,
        background: "transparent",
        colorScheme: "normal",
      }}
      onLoad={() => {
        const channel = new MessageChannel();
        port.current?.close();
        port.current = channel.port1;
        port.current.onmessage = ({ data }) => {
          if (data === "replay") replayCallback.current?.();
          else if (data === "error") fail(true);
        };
        ref.current?.contentWindow?.postMessage("init", "*", [channel.port2]);
        port.current.postMessage({ ...state, canReplay: !!onReplayClick });
      }}
    />
  ) : null;
}
