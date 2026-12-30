"use client";

import { useState, type ReactNode } from "react";
import { useLocale } from "@/components/providers/Providers";
import { L } from "@/lib/admin-i18n";
import { SplitChart } from "./Charts";
import { Card } from "./ui";

type UsageGroup = { label: string; color: string; raw: number | null; effective: number | null };

export function UsageSplitCard({ title, groups, children }: {
  title: string;
  groups: [UsageGroup, UsageGroup];
  children?: ReactNode;
}) {
  const { locale } = useLocale();
  const [metric, setMetric] = useState<"effective" | "raw">("effective");
  const labels = { effective: L(locale, "有效次数", "Effective"), raw: L(locale, "原始次数", "Raw") };
  const slice = (group: UsageGroup) => ({ ...group, value: group[metric] });
  const unavailable = groups.some((group) => group[metric] === null);
  return (
    <Card
      title={title}
      className="fc-usage-split"
      action={
        <div className="fc-seg" role="group" aria-label={title}>
          {(["effective", "raw"] as const).map((key) => (
            <button key={key} type="button" className="fc-seg-btn" aria-pressed={metric === key} onClick={() => setMetric(key)}>
              {labels[key]}
            </button>
          ))}
        </div>
      }
    >
      <SplitChart
        items={[slice(groups[0]), slice(groups[1])]}
        totalLabel={labels[metric]}
        emptyLabel={metric === "effective" ? L(locale, "暂无有效使用记录", "No effective usage") : L(locale, "暂无使用记录", "No usage recorded")}
        unavailableLabel={L(locale, "使用数据无法确认", "Usage cannot be confirmed")}
        unavailable={unavailable}
      />
      {children}
    </Card>
  );
}
