"use client";

// Interaction inspired by 夏夏的AI灵感 · 流体通知岛 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/08-rm16-01.js
import { controlSurface } from "./control-surfaces";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Props = {
  width: number;
  duration: number;
  zh: boolean;
  messages: string[];
  onRead?: (i: number) => void;
};
export function ExpandableStatusPill({ zh, width, duration, messages, onRead }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [open, show] = useState(false);
  const [index, set] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const remaining = messages.length - index;
  const close = () => {
    show(false);
    trigger.current?.focus();
  };
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      className="overflow-hidden rounded-3xl"
      style={{
        ...controlSurface,
        width: open ? width : 160,
        maxWidth: "100%",
        height: open ? 142 : 48,
        transition: "height " + ms + "ms,width " + ms + "ms",
      }}
    >
      <button
        type="button"
        className="flex h-[46px] w-full items-center justify-between gap-2 rounded-full px-4! focus-visible:outline-offset-[-3px]"
        aria-expanded={open}
        ref={trigger}
        onClick={() => show(!open)}
      >
        <span className="size-2 rounded-full bg-indigo-500" />
        {zh ? "未读" : "Unread"}
        <output style={{ fontVariantNumeric: "tabular-nums", fontWeight: 700 }}>{remaining}</output>
        <span aria-hidden>{open ? "−" : "+"}</span>
      </button>
      <div inert={!open} className="px-4 text-center">
        <p aria-live="polite" className="truncate py-2 font-medium">
          {messages[index] ?? (zh ? "全部已读" : "All caught up")}
        </p>
        <button
          className="rounded-full bg-indigo-600! px-4! py-2! text-xs! text-white!"
          type="button"
          onClick={() => {
            if (!remaining) {
              close();
              return;
            }
            onRead?.(index);
            set(index + 1);
          }}
        >
          {remaining ? (zh ? "标为已读" : "Mark as read") : zh ? "收起" : "Close"}
        </button>
      </div>
    </div>
  );
}
