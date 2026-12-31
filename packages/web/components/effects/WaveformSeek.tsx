"use client";
import { useState } from "react";
import { row, accent, useClock, fill } from "./interaction-tools";
import { Key, box } from "./control-parts";

export function WaveformSeek({
  zh,
  height,
  period,
}: {
  zh: boolean;
  height: number;
  period: number;
}) {
  const [running, set] = useState(false),
    [offset, seek] = useState(0);
  const { ref, time, reduced } = useClock(running);
  const value = Math.round(((((time / period) * 100 + offset) % 100) + 100) % 100) % 100;
  return (
    <div style={box}>
      <div style={{ ...row, position: "relative", width: "96%", height, gap: 3 }}>
        {Array.from({ length: 36 }, (_, i) => (
          <span
            key={i}
            style={{
              height: height * (0.18 + 0.8 * Math.abs(Math.sin(i * 0.74) * Math.cos(i * 0.27))),
              borderRadius: 9,
              background: (i * 100) / 36 < value ? accent : "currentColor",
              opacity: (i * 100) / 36 < value ? 1 : 0.35,
              flex: 1,
            }}
          />
        ))}
        <input
          type="range"
          className="peer"
          aria-label={zh ? "播放位置" : "Playback position"}
          style={{ ...fill, opacity: 0, cursor: "pointer" }}
          value={value}
          max={99}
          onChange={(e) => seek(+e.target.value - (time / period) * 100)}
        />
        <span className="pointer-events-none absolute inset-0 rounded-xl peer-focus-visible:ring-2 peer-focus-visible:ring-current" />
      </div>
      <div style={row}>
        <Key
          ref={ref}
          aria-pressed={reduced ? undefined : running}
          onClick={() => (reduced ? seek(offset + 10) : set(!running))}
        >
          {reduced ? "+10%" : running ? (zh ? "暂停" : "Pause") : zh ? "播放" : "Play"}
        </Key>
        <output style={{ width: 52 }}>{value}%</output>
      </div>
    </div>
  );
}
