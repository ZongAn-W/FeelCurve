"use client";

import { useId, useState } from "react";
import {
  NavIndicator,
  type NavIndicatorItem,
} from "@/components/effects/NavIndicator";
import { NAV_INDICATOR } from "@/content/effects/nav-indicator/constants";
import type { Locale, Params } from "@/content/effects/types";
import { readBool, readNumber } from "@/content/effects/types";

const VIEW_IDS = ["overview", "activity", "insights", "settings"] as const;
type ViewId = (typeof VIEW_IDS)[number];

const INK_LABELS = { overview: "Work", activity: "Feed", insights: "Stats", settings: "Access" };

type Copy = {
  label: string;
  hint: string;
  narrow: string;
  narrowHint: string;
  panelLabel: string;
  views: Record<ViewId, { label: string; body: string }>;
};

const COPY: Record<Locale, Copy> = {
  zh: {
    label: "作品集导航",
    hint: "用方向键切换标签",
    narrow: "窄屏换行",
    narrowHint: "跨行切换时，指示条直接移到选中的标签。",
    panelLabel: "视图内容",
    views: {
      overview: { label: "概览", body: "本周新增 3 个作品" },
      activity: { label: "动态", body: "2 分钟前保存了草稿" },
      insights: { label: "洞察", body: "本周浏览量增长 8%" },
      settings: { label: "设置", body: "仅团队成员可见" },
    },
  },
  en: {
    label: "Portfolio navigation",
    hint: "Use arrow keys to switch tabs.",
    narrow: "Narrow view",
    narrowHint: "The indicator jumps directly between rows.",
    panelLabel: "View content",
    views: {
      overview: { label: "Overview", body: "3 new projects this week" },
      activity: { label: "Activity", body: "Draft saved 2 minutes ago" },
      insights: { label: "Insights", body: "Views up 8% this week" },
      settings: { label: "Settings", body: "Visible to the team only" },
    },
  },
};

const CARD_STYLE = {
  background: "var(--demo-panel, #07080a)",
  border: "1px solid var(--demo-border, rgba(237, 238, 240, 0.08))",
  borderRadius: 16,
} as const;

const PANEL_STYLE = {
  background: "var(--demo-inset, #12151a)",
  border: "1px solid var(--demo-border, rgba(237, 238, 240, 0.08))",
  borderRadius: 14,
  padding: 14,
} as const;

const BUTTON_STYLE = {
  border: "1px solid var(--demo-border, rgba(237, 238, 240, 0.12))",
  borderRadius: 999,
  background: "transparent",
  color: "var(--demo-muted, #9a9ca1)",
  fontSize: 12,
  fontFamily: "inherit",
  padding: "6px 12px",
  cursor: "pointer",
} as const;

const ACTIVE_BUTTON_STYLE = {
  ...BUTTON_STYLE,
  background: "var(--demo-green-soft, rgba(201, 244, 90, 0.1))",
  borderColor: "var(--demo-green-line, rgba(201, 244, 90, 0.35))",
  color: "var(--demo-green, #c9f45a)",
} as const;

export function NavIndicatorDemo({
  params,
  locale,
  compact = false,
}: {
  params: Params;
  locale: Locale;
  compact?: boolean;
}) {
  const copy = COPY[locale];
  const duration = readNumber(
    params,
    "duration",
    NAV_INDICATOR.defaults.duration,
  );
  const thickness = readNumber(
    params,
    "thickness",
    NAV_INDICATOR.defaults.thickness,
  );
  const glow = readBool(params, "glow", NAV_INDICATOR.defaults.glow);
  const elastic = readBool(
    params,
    "elastic",
    NAV_INDICATOR.defaults.elastic,
  );

  const ink = readBool(params, "ink", NAV_INDICATOR.defaults.ink);
  const [active, setActive] = useState<ViewId>("overview");
  const [narrow, setNarrow] = useState(false);
  const panelId = useId();

  // A wrapped tab list skips the slide animation in narrow gallery cards.
  const viewIds = compact ? VIEW_IDS.slice(0, 3) : VIEW_IDS;
  const items: NavIndicatorItem[] = viewIds.map((id) => ({
    id,
    label: ink && locale === "en" ? INK_LABELS[id] : copy.views[id].label,
  }));
  const width = narrow
    ? NAV_INDICATOR.demo.narrowWidth
    : NAV_INDICATOR.demo.width;
  const current = copy.views[active];

  return (
    <div
      data-demo="nav-indicator"
      data-compact={compact || undefined}
      className="flex w-full flex-col items-center gap-3"
    >
      <div className="demoSurface w-full" style={{ ...CARD_STYLE, maxWidth: 360, padding: compact ? 8 : 16 }}>
        <div style={{ width, maxWidth: "100%" }}>
          <NavIndicator
            items={items}
            value={active}
            onChange={(id) => {
              if (viewIds.includes(id as ViewId)) setActive(id as ViewId);
            }}
            duration={duration}
            thickness={thickness}
            glow={glow}
            elastic={elastic}
            ink={ink}
            ariaLabel={copy.label}
            panelId={panelId}
          />
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-label={copy.panelLabel}
          style={{
            ...PANEL_STYLE,
            width,
            maxWidth: "100%",
            marginTop: 8,
            color: "var(--demo-text, #c7cbd3)",
            fontSize: 13,
          }}
        >
          {current.body}
        </div>

        {!compact && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-demo-narrow=""
              aria-pressed={narrow}
              onClick={() => setNarrow((value) => !value)}
              style={narrow ? ACTIVE_BUTTON_STYLE : BUTTON_STYLE}
            >
              {copy.narrow}
            </button>
            <span style={{ fontSize: 11, lineHeight: 1.5, color: "var(--demo-muted, #a5a9b1)" }}>
              {ink ? (locale === "zh" ? "横划或用方向键切换" : "Swipe or use arrow keys.") : copy.hint}
            </span>
          </div>
        )}

        {!compact && narrow ? (
          <p
            style={{
              margin: "8px 0 0",
              fontSize: 11,
              lineHeight: 1.5,
              color: "var(--demo-muted, #a5a9b1)",
            }}
          >
            {copy.narrowHint}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default NavIndicatorDemo;
