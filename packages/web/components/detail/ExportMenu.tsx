"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import type { PromptModule } from "@/content/effects/prompt-modules";
import { writeTextToClipboard } from "@/lib/clipboard";
import { recordGrowth } from "@/lib/growth";
import {
  exportAll, exportFile, publicEffectSpec, publicEffectUrl, type ExportFormat,
} from "@/lib/effect-export";
import type { EffectPageState } from "@/lib/effect-url";
import styles from "./PromptPanel.module.css";

function download(file: ReturnType<typeof exportFile>) {
  const url = URL.createObjectURL(new Blob([file.body], { type: file.type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportMenu({ module, state, hasSource, disabled = false }: {
  module: PromptModule;
  state: EffectPageState;
  hasSource: boolean;
  disabled?: boolean;
}) {
  const { t: { detail, toast } } = useLocale();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) return;
    panel.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !trigger.current?.parentElement?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function save(format: ExportFormat | "all") {
    download(format === "all"
      ? exportAll(module, state.params)
      : exportFile(publicEffectSpec(module, state, window.location.origin), format));
    recordGrowth("export", {
      method: format === "md" ? "markdown" : format === "json" ? "json" : "code",
      slug: module.spec.slug,
    });
    close();
  }

  async function copyLink() {
    const url = publicEffectUrl(window.location.origin, module, state, "prompt.md");
    const copied = await writeTextToClipboard(url);
    if (copied) recordGrowth("copy_link", { method: "link", slug: module.spec.slug });
    setStatus(copied ? detail.copied : toast.failed);
  }

  return (
    <div
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!open) return;
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const items = Array.from(panel.current!.querySelectorAll("button"));
          const index = items.findIndex((item) => item === event.target);
          const next = event.key === "ArrowDown" ? index + 1 : (index < 0 ? -1 : index - 1);
          items[(next + items.length) % items.length].focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        className={styles.export}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setStatus("");
          setOpen(!open);
        }}
      >
        {detail.export}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <div ref={panel} id={id} hidden={!open} className={styles.exportMenu}>
        <button type="button" onClick={() => save("md")}>{detail.exportMarkdown}</button>
        <button type="button" onClick={() => save("json")}>{detail.exportJson}</button>
        <button type="button" onClick={copyLink} aria-live="polite">
          {status || detail.copyAiLink}
        </button>
        <button type="button" onClick={() => save("all")}>{detail.exportAll}</button>
        {hasSource && <p>{detail.exportPrivacy}</p>}
      </div>
    </div>
  );
}
