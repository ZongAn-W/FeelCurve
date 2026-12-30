"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { fmtCompact, fmtNum, fmtRatio } from "@/lib/admin-format";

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
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 10].find((tick) => tick >= normalized) ?? 10;
  return step * magnitude;
}

function shortTick(label: string): string {
  if (label.includes(" ")) return label.slice(5, 16);
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) return label.slice(5);
  return label;
}

type TrendChartProps = {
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
  hideLegend?: boolean;
  stackedColumns?: { totalLabel: string };
};

export function TrendChart({
  labels, series, statuses, height = 260, formatValue = fmtNum, onSelect, selectedIndex = null,
  emptyLabel, uncollectedLabel, ariaLabel, hideLegend = false, stackedColumns,
}: TrendChartProps) {
  const { ref, width } = useContainerWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const hourly = labels.some((label) => label.includes(" "));
  const margin = { top: 14, right: hourly ? 40 : 20, bottom: 28, left: 46 };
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
  const totals = stackedColumns ? labels.map((_, i) => values.reduce((sum, row) => sum + (row[i] ?? 0), 0)) : null;
  const peak = hasValues ? Math.max(...(totals ?? flatValues)) : 4;
  const step = niceMax(peak / 4);
  const divisions = Math.max(1, Math.ceil(peak / step));
  const yMax = step * divisions;
  const bandWidth = plotW / Math.max(1, count);
  const columnWidth = Math.min(54, bandWidth * (bandWidth < 5 ? 1 : 0.68));
  const xOf = (index: number) => {
    if (stackedColumns || count <= 1) return margin.left + (index + 0.5) * bandWidth;
    return margin.left + (index * plotW) / (count - 1);
  };
  const yOf = (value: number) => margin.top + plotH - (value / yMax) * plotH;
  const yTicks = Array.from({ length: divisions + 1 }, (_, i) => i * step);
  const tickCount = Math.min(count, Math.max(2, Math.floor(plotW / (hourly ? 86 : 56)) + 1));
  const xTickIndexes = Array.from({ length: tickCount }, (_, i) => Math.round(i * (count - 1) / Math.max(1, tickCount - 1)));
  const active = hover ?? selectedIndex;

  function indexFromPointer(event: React.MouseEvent<SVGSVGElement>): number {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - margin.left;
    if (count <= 1) return 0;
    const index = stackedColumns ? Math.floor(x / bandWidth) : Math.round((x / plotW) * (count - 1));
    return Math.max(0, Math.min(count - 1, index));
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
      {!hideLegend && (
        <div className="fc-chart-legend" aria-hidden={series.length === 0}>
          {series.map((item) => (
            <span key={item.key} className="fc-legend-item">
              <span className="fc-legend-swatch" style={{ background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      )}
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
              onBlur={() => setHover(null)}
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
              {hasValues && stackedColumns && labels.map((_, index) => {
                if (isMissing(index)) return null;
                let base = 0;
                return (
                  <g key={index} opacity={active == null || active === index ? 1 : 0.5}>
                    {series.map((item, seriesIndex) => {
                      const value = values[seriesIndex][index];
                      if (!value) return null;
                      const bottom = yOf(base);
                      base += value;
                      const top = yOf(base);
                      return <rect key={item.key} x={xOf(index) - columnWidth / 2} y={top} width={columnWidth} height={bottom - top} fill={item.color} />;
                    })}
                  </g>
                );
              })}
              {hasValues && !stackedColumns && series.map((item, seriesIndex) => (
                <g key={item.key}>
                  {pathsFor(seriesIndex).map((d, pathIndex) => (
                    <path key={pathIndex} d={d} fill="none" stroke={item.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                  ))}
                  {values[seriesIndex].map((value, index) =>
                    value !== null && (count <= 14 || active === index || (values[seriesIndex][index - 1] == null && values[seriesIndex][index + 1] == null)) ? (
                      <circle key={index} cx={xOf(index)} cy={yOf(value)} r={active === index ? 4.6 : 3.2} fill={item.color} stroke="var(--surface)" strokeWidth={1.5} />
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
            {hover !== null && hover >= 0 && hover < count ? (
              <div
                className="fc-chart-tooltip"
                style={{ left: Math.max(0, Math.min(width - 204, xOf(hover) + (xOf(hover) > width / 2 ? -216 : 12))), top: 6 }}
                role="status"
              >
                <div className="fc-tooltip-title">{labels[hover]}</div>
                {isMissing(hover) ? <div className="fc-tooltip-note">{uncollectedLabel}</div> : null}
                {!isMissing(hover) && stackedColumns && totals && (
                  <div className="fc-tooltip-row">
                    <span className="fc-tooltip-label">{stackedColumns.totalLabel}</span>
                    <strong className="fc-tooltip-value">{formatValue(totals[hover])}</strong>
                  </div>
                )}
                {!isMissing(hover) && series.map((item, seriesIndex) => {
                  const value = values[seriesIndex][hover];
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

export const LineChart = TrendChart;

type Slice = { label: string; value: number | null; color: string };

export function SplitChart({ items, totalLabel, emptyLabel, unavailableLabel, unavailable }: {
  items: [Slice, Slice];
  totalLabel: string;
  emptyLabel: string;
  unavailableLabel?: string;
  unavailable?: boolean;
}) {
  const [first, second] = items;
  if (unavailable || first.value === null || second.value === null) {
    return <div className="fc-empty">{unavailableLabel ?? emptyLabel}</div>;
  }
  const total = first.value + second.value;
  if (!total) return <div className="fc-empty">{emptyLabel}</div>;
  const split = (first.value / total) * 100;
  return (
    <div className="fc-split">
      <div className="fc-split-ring" style={{ background: `conic-gradient(${first.color} ${split}%, ${second.color} 0)` }}>
        <div className="fc-split-total">
          <strong title={fmtNum(total)}>{fmtCompact(total)}</strong>
          <span>{totalLabel}</span>
        </div>
      </div>
      <dl className="fc-split-legend">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="fc-legend-item">
              <span className="fc-legend-swatch" style={{ background: item.color }} aria-hidden="true" />
              {item.label}
            </dt>
            <dd><strong>{fmtNum(item.value)}</strong> {fmtRatio((item.value ?? 0) / total)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Sparkline({ values, color = "var(--accent)", height = 34 }: { values: (number | null)[]; color?: string; height?: number }) {
  const width = 120;
  const max = Math.max(1, ...values.map((value) => value ?? 0));
  const step = (width - 6) / Math.max(1, values.length - 1);
  const points = values.map((value, i) => value === null ? null : {
    x: values.length === 1 ? width / 2 : 3 + i * step,
    y: height - 3 - (value / max) * (height - 6),
  });
  const d = points.map((point, i) => point ? (points[i - 1] ? "L" : "M") + point.x.toFixed(1) + " " + point.y.toFixed(1) : "").join(" ");
  return (
    <svg width={width} height={height} viewBox={"0 0 " + width + " " + height} aria-hidden="true" className="fc-sparkline" preserveAspectRatio="none">
      <path d={d} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {points.map((point, i) => point && !points[i + 1] ? <circle key={i} cx={point.x} cy={point.y} r={3} fill={color} /> : null)}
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
              <Link className="fc-barlist-row fc-barlist-link" href={item.href}>{content}</Link>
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
        <div key={item.key} className="fc-col" tabIndex={0} aria-label={[item.label, formatValue(item.value), item.secondary].filter(Boolean).join(", ")}>
          <div className="fc-col-bar-wrap">
            <span className="fc-col-bar" style={{ height: item.value > 0 ? Math.max(1, (item.value / max) * 100) + "%" : 0, background: color }} />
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
