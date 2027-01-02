"use client";

// Interaction inspired by 夏夏的AI灵感 · 分隔线擦开搜索框与逐字输入 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/20-brut-search.js
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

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
      className="flex h-14 max-w-full items-center overflow-hidden rounded-full border border-line bg-surface shadow-lg focus-within:ring-2 focus-within:ring-indigo-500"
      style={{ width: open ? width : 56, transition: "width " + ms + "ms" }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.nativeEvent.isComposing) close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="grid size-[54px] shrink-0 place-items-center rounded-full"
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
        className="min-w-0 flex-1 bg-transparent outline-none"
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
