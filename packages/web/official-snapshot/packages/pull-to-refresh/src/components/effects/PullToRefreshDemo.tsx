"use client";

import { useState } from "react";
import { pullToRefreshDefaults } from "../../content/effects/pull-to-refresh/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PullToRefresh } from "./PullToRefresh";

export const PullToRefreshDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, setValue] = useState(0);
  const zh = locale === "zh";
  const rows = zh
    ? ["设计评审", "交互原型", "项目简报", "界面草图", "配色方案"]
    : ["Design review", "Prototype", "Project brief", "Wireframes", "Color palette"];
  return (
    <div className="w-full" style={{ maxWidth: compact ? 276 : 340 }}>
      <PullToRefresh
        labels={
          zh
            ? {
                idle: "下拉刷新",
                pull: "继续下拉",
                ready: "松手刷新",
                busy: "刷新中",
                done: "已更新",
                error: "刷新失败",
                action: "刷新",
                list: "最近文件",
              }
            : {
                idle: "Pull to refresh",
                pull: "Keep pulling",
                ready: "Release to refresh",
                busy: "Refreshing",
                done: "Updated",
                error: "Refresh failed",
                action: "Refresh",
                list: "Recent files",
              }
        }
        onRefresh={(signal) =>
          new Promise<void>((resolve) => {
            const timer = window.setTimeout(() => {
              setValue((n) => n + 1);
              resolve();
            }, 900);
            signal.addEventListener(
              "abort",
              () => {
                window.clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
          })
        }
        threshold={readNumber(params, "threshold", pullToRefreshDefaults.threshold)}
        returnMs={readNumber(params, "returnMs", pullToRefreshDefaults.returnMs)}
      >
        {rows.map((_, i) => {
          const index = (i + value) % rows.length;
          return (
            <div
              key={index}
              className="flex h-10 items-center gap-3 border-t border-line px-1 text-sm"
            >
              <span
                aria-hidden
                className="size-4 rounded-sm"
                style={{
                  background: ["#4382ea", "#16a893", "#e89836", "#9365d9", "#e5697a"][index],
                }}
              />
              {rows[index]}
              <span className="ml-auto text-xs text-muted tabular-nums">
                v{Math.floor((i + value) / rows.length) + 1}
              </span>
            </div>
          );
        })}
      </PullToRefresh>
    </div>
  );
};
