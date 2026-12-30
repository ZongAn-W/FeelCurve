"use client";

import { useState, type CSSProperties } from "react";
import type { Locale, Params } from "@/content/effects/types";
import { readNumber } from "@/content/effects/types";
import { ModalEntrance } from "@/components/effects/ModalEntrance";
import { MODAL_ENTRANCE } from "@/content/effects/modal-entrance/constants";

type Copy = {
  pageTitle: string;
  rows: string[];
  open: string;
  dialogTitle: string;
  dialogBody: string;
  cancel: string;
  confirm: string;
  close: string;
  hint: string;
};

const COPY: Record<Locale, Copy> = {
  zh: {
    pageTitle: "Orbit 项目",
    rows: ["草稿已同步", "等待评审 · 2"],
    open: "打开弹窗",
    dialogTitle: "删除项目？",
    dialogBody: "项目和 3 份草稿将被永久删除。",
    cancel: "取消",
    confirm: "删除项目",
    close: "关闭弹窗",
    hint: "Tab 切换焦点，Esc 关闭弹窗",
  },
  en: {
    pageTitle: "Orbit project",
    rows: ["Drafts synced", "Awaiting review · 2"],
    open: "Open dialog",
    dialogTitle: "Delete project?",
    dialogBody: "This permanently deletes the project and its 3 drafts.",
    cancel: "Cancel",
    confirm: "Delete project",
    close: "Close dialog",
    hint: "Tab moves focus. Esc closes the dialog.",
  },
};

const CARD_STYLE: CSSProperties = {
  position: "relative",
  width: "100%",
  maxWidth: MODAL_ENTRANCE.demo.stageWidth,
  height: MODAL_ENTRANCE.demo.stageHeight,
  padding: 16,
  borderRadius: 16,
  border: "1px solid var(--demo-border, rgba(237, 238, 240, 0.08))",
  background: "var(--demo-panel, #0c0e11)",
  overflow: "hidden",
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: 12,
};

const OPEN_BUTTON_STYLE: CSSProperties = {
  alignSelf: "flex-start",
  padding: "8px 14px",
  borderRadius: 9,
  border: "1px solid var(--demo-green-line, rgba(201, 244, 90, 0.4))",
  background: "#c9f45a",
  color: "#07080a",
  fontSize: 12.5,
  fontWeight: 600,
  cursor: "pointer",
};

const DIALOG_BUTTON_BASE: CSSProperties = {
  flex: "1 0 auto",
  padding: "8px 8px",
  borderRadius: 9,
  fontSize: 12.5,
  fontWeight: 600,
  cursor: "pointer",
};

export default function ModalEntranceDemo({
  params,
  locale,
  compact = false,
}: {
  params: Params;
  locale: Locale;
  compact?: boolean;
}) {
  const copy = COPY[locale];
  const overlayMs = readNumber(params, "overlayMs", MODAL_ENTRANCE.defaults.overlayMs);
  const panelMs = readNumber(params, "panelMs", MODAL_ENTRANCE.defaults.panelMs);
  const closeMs = readNumber(params, "closeMs", MODAL_ENTRANCE.defaults.closeMs);
  const offset = readNumber(params, "offset", MODAL_ENTRANCE.defaults.offset);
  const scale = readNumber(params, "scale", MODAL_ENTRANCE.defaults.scale);
  const [open, setOpen] = useState(false);

  return (
    <div
      data-demo="modal-entrance"
      data-compact={compact || undefined}
      style={{
        width: "100%",
        maxWidth: 360,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div className="demoSurface" style={CARD_STYLE}>
        <h3
          style={{
            margin: 0,
            fontSize: 16,
            fontWeight: 600,
            color: "var(--demo-text, #edeef0)",
            letterSpacing: "-0.01em",
          }}
        >
          {copy.pageTitle}
        </h3>
        <div style={{ display: "grid", gap: 6 }}>
          {copy.rows.map((row) => (
            <div
              key={row}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 10px",
                borderRadius: 9,
                border: "1px solid var(--demo-border, rgba(237, 238, 240, 0.06))",
                background: "var(--demo-inset, rgba(237, 238, 240, 0.03))",
                fontSize: 11.5,
                color: "var(--demo-muted, #9a9ca1)",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: "var(--demo-green, rgba(201, 244, 90, 0.65))",
                  flexShrink: 0,
                }}
              />
              {row}
            </div>
          ))}
        </div>

        <button
          type="button"
          data-demo-open=""
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          style={OPEN_BUTTON_STYLE}
        >
          {copy.open}
        </button>

        <ModalEntrance
          open={open}
          onClose={() => setOpen(false)}
          title={copy.dialogTitle}
          description={copy.dialogBody}
          overlayMs={overlayMs}
          panelMs={panelMs}
          closeMs={closeMs}
          offset={offset}
          scale={scale}
          closeLabel={copy.close}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                ...DIALOG_BUTTON_BASE,
                background: "var(--demo-inset, rgba(237, 238, 240, 0.06))",
                border: "1px solid var(--demo-border, rgba(237, 238, 240, 0.14))",
                color: "var(--demo-text, #edeef0)",
              }}
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                ...DIALOG_BUTTON_BASE,
                background: "#c9f45a",
                border: "1px solid var(--demo-green-line, rgba(201, 244, 90, 0.4))",
                color: "#07080a",
              }}
            >
              {copy.confirm}
            </button>
          </div>
        </ModalEntrance>
      </div>

      {!compact && (
        <p style={{ margin: 0, fontSize: 11.5, lineHeight: 1.55, color: "var(--color-muted)" }}>
          {copy.hint}
        </p>
      )}
    </div>
  );
}
