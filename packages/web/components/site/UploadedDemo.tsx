"use client";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type { EffectModule } from "@/content/effects/types";
import { frameDocument } from "@/lib/package-frame";
import { packageData } from "@/lib/catalog-package";

let engine: Promise<string> | undefined;
function runtime() {
  return (engine ??= fetch("/demo-runtime/react.js")
    .then(async (r) => {
      if (!r.ok) throw Error("Runtime unavailable");
      return r.text();
    })
    .catch((error) => {
      engine = undefined;
      throw error;
    }));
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
}: Props & { slug: string; id: string; admin: boolean }) {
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
    Promise.all([runtime(), packageData(slug, id, admin, "demo")])
      .then(([react, artifact]) => {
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
  }, [slug, id, admin]);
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
