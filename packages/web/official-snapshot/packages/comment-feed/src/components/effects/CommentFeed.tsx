"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Key, Reveal, box, field, tint } from "./control-parts";

export function CommentFeed({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [entries, set] = useState<string[]>([]),
    [text, edit] = useState("");
  const name = zh ? "添加批注" : "Add comment";
  return (
    <div style={box}>
      <output>
        {zh ? "批注" : "Comments"} · {entries.length}
      </output>
      {entries.slice(-2).map((v, i) => (
        <Reveal key={Math.max(0, entries.length - 2) + i} ms={ms} distance={lift}>
          <div
            style={{
              maxWidth: 198,
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              background: tint,
              padding: "4px 10px",
              borderRadius: 10,
            }}
          >
            {v}
          </div>
        </Reveal>
      ))}
      <form
        style={{ ...row, width: "100%" }}
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) {
            set([...entries, text.trim()]);
            edit("");
          }
        }}
      >
        <input
          style={field}
          value={text}
          maxLength={80}
          placeholder={name}
          aria-label={name}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.nativeEvent.isComposing) e.stopPropagation();
          }}
        />
        <Key type="submit" disabled={!text.trim()} aria-label={zh ? "发送" : "Send"}>
          ↑
        </Key>
      </form>
    </div>
  );
}
