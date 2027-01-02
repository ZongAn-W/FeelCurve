"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Reveal } from "./control-parts";
import { SurfaceKey as Key, tray as box, editor as field, teal } from "./surface-parts";

export function CommandPalette({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [q, query] = useState(""),
    [n, set] = useState(0),
    [done, run] = useState("");
  const list = (zh ? ["新建文件", "打开文件", "打印"] : ["New file", "Open file", "Print"]).filter(
    (x) => x.toLowerCase().includes(q.toLowerCase()),
  );
  const label = zh ? "查找命令" : "Find a command";
  return (
    <div style={box}>
      <input
        aria-label={label}
        placeholder={label}
        value={q}
        style={field}
        onChange={(e) => {
          query(e.target.value);
          set(0);
          run("");
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            query("");
            set(0);
            run("");
          }
          if (!list.length) return;
          if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            set((n + (e.key === "ArrowUp" ? -1 : 1) + list.length) % list.length);
          }
          if (e.key === "Enter") run(list[n]);
        }}
      />
      <Reveal ms={ms} key={q} distance={travel}>
        <div style={{ ...row, gap: 5, flexWrap: "wrap" }}>
          {list.length
            ? list.map((item, i) => (
                <Key
                  key={item}
                  style={{ padding: "8px 10px" }}
                  aria-pressed={i === n}
                  onClick={() => {
                    set(i);
                    run(item);
                  }}
                >
                  {item}
                </Key>
              ))
            : zh
              ? "没有匹配项"
              : "No matches"}
        </div>
      </Reveal>
      <output style={{ color: done ? teal : undefined, fontWeight: 600 }}>
        {done ? "✓ " + done : list[n] || "0"}
      </output>
    </div>
  );
}
