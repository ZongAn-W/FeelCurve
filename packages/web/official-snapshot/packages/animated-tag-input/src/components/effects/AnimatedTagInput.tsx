"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, Icon } from "./motion-kit";
import { controlSurface, fieldColors } from "./control-surfaces";

type Props = { zh: boolean; maxTags: number; enterMs: number; gap: number };

export function AnimatedTagInput({ zh, maxTags, enterMs, gap }: Props) {
  const reduced = useReducedMotion();
  const serial = useRef(2);
  const [tags, setTags] = useState<{ id: number; text?: string }[]>([{ id: 0 }, { id: 1 }]);
  const sample = zh ? ["动效", "交互"] : ["Motion", "Interaction"];
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const full = tags.length >= maxTags;
  const add = () => {
    const next = value.trim();
    if (!next) return;
    if (full) {
      setLimitReached(true);
      return;
    }
    const tag = { id: serial.current++, text: next };
    setTags((items) => [...items, tag]);
    setValue("");
    setLimitReached(false);
  };
  return (
    <div className="w-full py-2">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
        {zh ? "标签" : "Tags"}<span className="text-xs tabular-nums text-muted">{tags.length}/{maxTags}</span>
      </div>
      <div
        className="flex max-h-[130px] min-h-14 overflow-y-auto w-full flex-wrap items-center rounded-[14px] p-2.5"
        style={{
          ...controlSurface,
          gap,
          backgroundColor: limitReached && full ? fieldColors.error : focused ? fieldColors.focused : fieldColors.idle,
          transition: reduced ? "none" : "background-color 160ms ease",
        }}
      >
        {tags.map((entry, index) => {
          const tag = entry.text ?? sample[entry.id];
          return (
            <motion.span
              key={entry.id}
              layout={reduced ? false : "position"}
              initial={reduced ? false : { opacity: 0, scale: .72 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduced ? 0 : enterMs / 1000, ease: [.22, .85, .3, 1] }}
              className="inline-flex h-8 max-w-[140px] items-center gap-1 rounded-[8px] px-2.5 text-xs font-semibold text-[#242136]"
              style={{ background: ["#cfbeff", "#9be6d5", "#ffca99"][entry.id % 3] }}
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                aria-label={`${zh ? "删除标签" : "Remove tag"} ${tag}`}
                className={`grid size-4 shrink-0 place-items-center rounded-full hover:bg-indigo-500/20 ${focusRing}`}
                onClick={() => {
                  setTags((items) => items.filter((_, at) => at !== index));
                  setLimitReached(false);
                }}
              >
                <Icon name="close" size={11} />
              </button>
            </motion.span>
          );
        })}
        <motion.input
          layout={reduced ? false : "position"}
          transition={{ duration: reduced ? 0 : enterMs / 1000 }}
          value={value}
          style={{ minWidth: 76, fontSize: 13 }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-label={zh ? "输入标签后按 Enter 添加" : "Type a tag and press Enter to add"}
          placeholder={full ? (zh ? "已达上限" : "Limit reached") : zh ? "添加标签…" : "Add a tag..."}
          className="h-8 flex-1 bg-transparent px-1 placeholder:text-muted outline-none! forced-colors:focus-visible:outline-solid!"
          onChange={(event) => {
            setValue(event.target.value);
            setLimitReached(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              if (event.nativeEvent.isComposing) return;
              event.preventDefault();
              add();
            }
            if (event.key === "Backspace" && value === "" && tags.length > 0) {
              setTags((items) => items.slice(0, -1));
              setLimitReached(false);
            }
          }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
        <span role="status">{limitReached && full ? (zh ? `最多添加 ${maxTags} 个标签` : `Add up to ${maxTags} tags`) : (zh ? "按 Enter 添加" : "Press Enter to add")}</span>
      </div>
    </div>
  );
}
