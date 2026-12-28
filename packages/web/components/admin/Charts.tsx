"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { fmtCompact, fmtNum } from "@/lib/admin-format";

export type ChartSeries = { key: string; label: string; color: string; values: (number | null)[] };

function useContainerWidth<T extends HTMLElement>(fallback = 720) {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setWidth(Math.max(220, Math.round(element.getBoundingClientRect().width)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

function niceMax(value: number): number {
  if (value <= 5) return Math.max(1, Math.ceil(value));
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const normalized = value / magnitude;
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
  return step * magnitude;
}

function shortTick(label: string): string {
  if (label.includes(" ")) return label.slice(5, 16);
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) return label.slice(5);
  return label;
}

type LineChartProps = {
  labels: string[];
  series: ChartSeries[];
  statuses?: string[];
  height?: number;
  formatValue?: (value: number) => string;
  onSelect?: (index: number) => void;
  selectedIndex?: number | null;
  emptyLabel: string;
  uncollectedLabel: string;
  ariaLabel?: string;
};

export function LineChart({
  labels, series, statuses, height = 260, formatValue = fmtNum, onSelect, selectedIndex = null,
  emptyLabel, uncollectedLabel, ariaLabel,
}: LineChartProps) {
  const { ref, width } = useContainerWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const margin = { top: 14, right: 14, bottom: 28, left: 46 };
  const plotW = Math.max(40, width - margin.left - margin.right);
  const plotH = Math.max(40, height - margin.top - margin.bottom);
  const count = labels.length;
  const isMissing = (index: number) => statuses?.[index] === "uncollected";
  const values = useMemo(
    () => series.map((item) => item.values.map((value, index) => (value === null || value === undefined || isMissing(index) ? null : value))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, statuses],
  );
  const flatValues = values.flat().filter((value): value is number => value !== null);
  const hasValues = flatValues.length > 0;
  const yMax = hasValues ? niceMax(Math.max(...flatValues)) : 4;
  const xOf = (index: number) => count <= 1 ? margin.left + plotW / 2 : margin.left + (index * plotW) / (count - 1);
  const yOf = (value: number) => margin.top + plotH - (value / yMax) * plotH;
  const bandWidth = count <= 1 ? plotW : Math.max(2, plotW / count);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((fraction) => fraction * yMax);
  const xTickStep = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(plotW / 74))));
  const xTickIndexes: number[] = [];
  for (let i = 0; i < count; i += xTickStep) xTickIndexes.push(i);
  if (count > 0 && xTickIndexes[xTickIndexes.length - 1] !== count - 1) xTickIndexes.push(count - 1);
  const active = hover ?? selectedIndex;

  function indexFromPointer(event: React.MouseEvent<SVGSVGElement>): number {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - margin.left;
    if (count <= 1) return 0;
    return Math.max(0, Math.min(count - 1, Math.round((x / plotW) * (count - 1))));
  }

  function pathsFor(seriesIndex: number): string[] {
    const points = values[seriesIndex];
    const paths: string[] = [];
    let current = "";
    for (let i = 0; i < count; i++) {
      const value = points[i];
      if (value === null) {
        if (current) paths.push(current);
        current = "";
        continue;
      }
      const command = current ? "L" : "M";
      current += command + xOf(i).toFixed(1) + " " + yOf(value).toFixed(1) + " ";
    }
    if (current) paths.push(current);
    return paths;
  }

  return (
    <div className="fc-chart" ref={ref}>
      <div className="fc-chart-legend" aria-hidden={series.length === 0}>
        {series.map((item) => (
          <span key={item.key} className="fc-legend-item">
            <span className="fc-legend-swatch" style={{ background: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
      <div className="fc-chart-canvas" style={{ height }}>
        {count === 0 ? (
          <div className="fc-chart-empty">{emptyLabel}</div>
        ) : (
          <>
            <svg
              width={width}
              height={height}
              viewBox={"0 0 " + width + " " + height}
              role="img"
              aria-label={ariaLabel ?? "trend chart"}
              tabIndex={0}
              className="fc-chart-svg"
              onPointerMove={(event) => setHover(indexFromPointer(event))}
              onPointerLeave={() => setHover(null)}
              onClick={(event) => {
                if (!onSelect) return;
                const idx = indexFromPointer(event);
                setHover(idx);
                onSelect(idx);
              }}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                if (event.key === "Enter" || event.key === " ") {
                  onSelect?.(hover ?? selectedIndex ?? 0);
                  return;
                }
                const base = hover ?? selectedIndex ?? 0;
                const next = Math.max(0, Math.min(count - 1, base + (event.key === "ArrowRight" ? 1 : -1)));
                setHover(next);
                onSelect?.(next);
              }}
            >
              {labels.map((_, index) =>
                isMissing(index) ? (
                  <rect
                    key={"missing" + index}
                    x={Math.max(margin.left - 2, xOf(index) - bandWidth / 2)}
                    y={margin.top}
                    width={bandWidth}
                    height={plotH}
                    className="fc-chart-missing"
                  />
                ) : null,
              )}
              {yTicks.map((tick, index) => {
                const y = yOf(tick);
                return (
                  <g key={"y" + index}>
                    <line x1={margin.left} x2={margin.left + plotW} y1={y} y2={y} className="fc-chart-grid" />
                    <text x={margin.left - 8} y={y + 3.5} textAnchor="end" className="fc-chart-axis">
                      {fmtCompact(tick)}
                    </text>
                  </g>
                );
              })}
              {xTickIndexes.map((index) => (
                <g key={"x" + index}>
                  <line x1={xOf(index)} x2={xOf(index)} y1={margin.top + plotH} y2={margin.top + plotH + 4} className="fc-chart-grid" />
                  <text x={xOf(index)} y={height - 8} textAnchor="middle" className="fc-chart-axis">
                    {shortTick(labels[index])}
                  </text>
                </g>
              ))}
              {typeof selectedIndex === "number" && selectedIndex >= 0 && selectedIndex < count ? (
                <line
                  x1={xOf(selectedIndex)} x2={xOf(selectedIndex)} y1={margin.top} y2={margin.top + plotH}
                  className="fc-chart-selected"
                />
              ) : null}
              {hasValues && series.map((item, seriesIndex) => (
                <g key={item.key}>
                  {pathsFor(seriesIndex).map((d, pathIndex) => (
                    <path key={pathIndex} d={d} fill="none" stroke={item.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                  ))}
                  {values[seriesIndex].map((value, index) =>
                    value !== null && (count === 1 || (active === index)) ? (
                      <circle key={index} cx={xOf(index)} cy={yOf(value)} r={active === index ? 3.6 : 2.4} fill={item.color} stroke="var(--surface)" strokeWidth={1.5} />
                    ) : null,
                  )}
                </g>
              ))}
              {typeof active === "number" && active >= 0 && active < count ? (
                <line
                  x1={xOf(active)} x2={xOf(active)} y1={margin.top} y2={margin.top + plotH}
                  className="fc-chart-crosshair"
                />
              ) : null}
            </svg>
            {!hasValues ? <div className="fc-chart-empty fc-chart-empty-float">{emptyLabel}</div> : null}
            {typeof active === "number" && active >= 0 && active < count ? (
              <div
                className="fc-chart-tooltip"
                style={{ left: Math.max(96, Math.min(width - 96, xOf(active))), top: 6 }}
                role="status"
              >
                <div className="fc-tooltip-title">{labels[active]}</div>
                {isMissing(active) ? <div className="fc-tooltip-note">{uncollectedLabel}</div> : null}
                {!isMissing(active) && series.map((item, seriesIndex) => {
                  const value = values[seriesIndex][active];
                  return (
                    <div key={item.key} className="fc-tooltip-row">
                      <span className="fc-legend-swatch" style={{ background: item.color }} />
                      <span className="fc-tooltip-label">{item.label}</span>
                      <span className="fc-tooltip-value">{value === null ? "–" : formatValue(value)}</span>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

export function Sparkline({ values, color = "var(--accent)", height = 34 }: { values: (number | null)[]; color?: string; height?: number }) {
  const width = 120;
  const points = values.map((value, index) => ({ value, index })).filter((item): item is { value: number; index: number } => item.value !== null);
  if (points.length === 0) return <svg width={width} height={height} aria-hidden="true" className="fc-sparkline" />;
  const max = Math.max(1, ...points.map((item) => item.value));
  const stepX = points.length > 1 ? (width - 4) / (values.length - 1) : 0;
  const coords = points.map((item) => {
    const x = 2 + (values.length > 1 ? item.index * stepX : width / 2);
    const y = height - 3 - (item.value / max) * (height - 6);
    return [x, y] as const;
  });
  const d = coords.map(([x, y], index) => (index === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1)).join(" ");
  return (
    <svg width={width} height={height} viewBox={"0 0 " + width + " " + height} aria-hidden="true" className="fc-sparkline" preserveAspectRatio="none">
      <path d={d} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export type BarItem = { key: string; label: string; value: number; secondary?: string; href?: string; onClick?: () => void; title?: string };

export function BarList({
  items, formatValue = fmtNum, color = "var(--accent)", maxOverride, emptyLabel, ranked = false, onItemClick,
}: {
  items: BarItem[];
  formatValue?: (value: number) => string;
  color?: string;
  maxOverride?: number;
  emptyLabel: string;
  ranked?: boolean;
  onItemClick?: (key: string) => void;
}) {
  if (items.length === 0) return <div className="fc-empty">{emptyLabel}</div>;
  const max = Math.max(1, maxOverride ?? 0, ...items.map((item) => item.value));
  return (
    <ul className="fc-barlist">
      {items.map((item, index) => {
        const content: ReactNode = (
          <>
            <span className="fc-barlist-head">
              {ranked ? <span className="fc-barlist-rank">{String(index + 1).padStart(2, "0")}</span> : null}
              <span className="fc-barlist-label" title={item.title ?? item.label}>{item.label}</span>
              <span className="fc-barlist-nums">
                <span className="fc-barlist-value">{formatValue(item.value)}</span>
                {item.secondary ? <span className="fc-barlist-secondary">{item.secondary}</span> : null}
              </span>
            </span>
            <span className="fc-barlist-track">
              <span className="fc-barlist-fill" style={{ width: (item.value / max) * 100 + "%", background: color }} />
            </span>
          </>
        );
        if (item.href) {
          return (
            <li key={item.key}>
              <a className="fc-barlist-row fc-barlist-link" href={item.href}>{content}</a>
            </li>
          );
        }
        if (item.onClick || onItemClick) {
          return (
            <li key={item.key}>
              <button type="button" className="fc-barlist-row fc-barlist-link" onClick={() => (item.onClick ? item.onClick() : onItemClick?.(item.key))}>
                {content}
              </button>
            </li>
          );
        }
        return (
          <li key={item.key}>
            <div className="fc-barlist-row">{content}</div>
          </li>
        );
      })}
    </ul>
  );
}

export function ColumnChart({
  items, height = 132, color = "var(--accent)", emptyLabel, formatValue = fmtNum,
}: {
  items: { key: string; label: string; value: number; secondary?: string }[];
  height?: number;
  color?: string;
  emptyLabel: string;
  formatValue?: (value: number) => string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const hasAny = items.some((item) => item.value > 0);
  if (items.length === 0 || !hasAny) return <div className="fc-empty">{emptyLabel}</div>;
  return (
    <div className="fc-colchart" style={{ height }}>
      {items.map((item) => (
        <div key={item.key} className="fc-col" tabIndex={0} aria-label={item.label + ": " + formatValue(item.value)}>
          <div className="fc-col-bar-wrap">
            <span className="fc-col-bar" style={{ height: Math.max(1, (item.value / max) * 100) + "%", background: color }} />
            <span className="fc-col-tip">
              {item.label} · {formatValue(item.value)}{item.secondary ? " · " + item.secondary : ""}
            </span>
          </div>
          <span className="fc-col-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
