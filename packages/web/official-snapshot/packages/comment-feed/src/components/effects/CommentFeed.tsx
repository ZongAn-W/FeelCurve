"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Reveal } from "./control-parts";
import {
  SurfaceKey as Key,
  tray as box,
  editor as field,
  well as tint,
  selected,
} from "./surface-parts";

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
  function send() {
    if (text.trim()) {
      set([...entries, text.trim()]);
      edit("");
    }
  }
  return (
    <div style={box}>
      <output style={{ fontWeight: 600, justifySelf: "start" }}>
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
              padding: "6px 12px",
              borderRadius: 10,
            }}
          >
            {v}
          </div>
        </Reveal>
      ))}
      <div style={{ ...row, width: "100%", gap: 6 }}>
        <input
          style={field}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          value={text}
          maxLength={80}
          placeholder={name}
          aria-label={name}
          onChange={(e) => edit(e.target.value)}
        />
        <Key
          style={text.trim() ? { ...selected, fontSize: 18 } : { fontSize: 18 }}
          onClick={send}
          disabled={!text.trim()}
          aria-label={zh ? "发送" : "Send"}
        >
          ↑
        </Key>
      </div>
    </div>
  );
}
