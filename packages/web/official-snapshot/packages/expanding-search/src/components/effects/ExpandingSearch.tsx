"use client";

// Interaction inspired by 夏夏的AI灵感 · 分隔线擦开搜索框与逐字输入 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/20-brut-search.js
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

import { controlSurface, fieldColors, fieldText } from "./control-surfaces";

type Props = {
  width: number;
  duration: number;
  zh: boolean;
  query: string;
  onChange: (s: string) => void;
  onSearch?: (s: string) => void;
};
export function ExpandingSearch({ zh, width, duration, query, onChange, onSearch }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [open, show] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    show(false);
    onChange("");
    trigger.current?.focus();
  };
  return (
    <div
      role="search"
      className="flex h-14 max-w-full items-center overflow-hidden rounded-full has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-indigo-500"
      style={{
        ...controlSurface,
        width: open ? width : 56,
        backgroundColor: open ? fieldColors.focused : fieldColors.idle,
        color: open ? fieldText.focused : "inherit",
        transition: "width " + ms + "ms, background-color " + ms + "ms",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.nativeEvent.isComposing) close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        style={{ outlineOffset: -5, width: 56, height: 56 }}
        className="grid shrink-0 place-items-center rounded-full"
        aria-expanded={open}
        aria-label={zh ? "搜索" : "Search"}
        onClick={() => {
          show(true);
          input.current?.focus();
          if (open && query) onSearch?.(query);
        }}
      >
        <svg
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
      </button>
      <input
        type="search"
        ref={input}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        aria-label={zh ? "关键词" : "Keywords"}
        placeholder={zh ? "输入关键词" : "Search"}
        className="min-w-0 flex-1 bg-transparent [&::-webkit-search-cancel-button]:hidden"
        style={{ fontSize: 16, outline: "2px solid transparent" }}
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onSearch?.(query);
          }
        }}
      />
      {open && (
        <button
          type="button"
          style={{ marginRight: 8, outlineOffset: -2, background: fieldColors.idle }}
          className="size-10 shrink-0 rounded-full text-lg!"
          aria-label={zh ? "关闭搜索" : "Close search"}
          onClick={close}
        >
          ×
        </button>
      )}
    </div>
  );
}
