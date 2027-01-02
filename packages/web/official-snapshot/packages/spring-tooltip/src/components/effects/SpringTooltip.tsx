"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, Icon, type IconName } from "./motion-kit";

type Props = { zh: boolean; offset: number; springMs: number; arrow: number };

export function SpringTooltip({ zh, offset, springMs, arrow }: Props) {
  const reduced = useReducedMotion();
  const tipId = useId();
  const labels = zh ? ["预览效果", "添加一项", "复制内容"] : ["Preview", "Add item", "Copy"];
  const icons: IconName[] = ["play", "plus", "copy"];
  const stage = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const tip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [stageWidth, setStageWidth] = useState(316);
  const [pos, setPos] = useState({ left: 0, top: 6, width: 80, arrowLeft: 20, above: true });
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setStageWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (active === null) return;
    const button = buttons.current[active];
    const bubble = tip.current;
    if (!button || !bubble) return;
    const bubbleWidth = (bubble.lastElementChild?.clientWidth ?? 50) + 26;
    const stageBox = stage.current!.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    const scale = stageBox.width / stageWidth;
    const center = (buttonBox.left - stageBox.left + buttonBox.width / 2) / scale;
    const left = clamp(center - bubbleWidth / 2, 4, Math.max(4, stageWidth - bubbleWidth - 4));
    const buttonTop = (buttonBox.top - stageBox.top) / scale;
    const above = buttonTop - offset - arrow - 30 >= 4;
    const top = above ? buttonTop - offset - arrow - 30 : buttonTop + 40 + offset + arrow;
    setPos({
      left,
      top,
      width: bubbleWidth,
      arrowLeft: clamp(center - left - arrow / 2, 5, Math.max(5, bubbleWidth - arrow - 5)),
      above,
    });
  }, [active, offset, arrow, stageWidth, zh]);
  const show = (index: number) => {
    setActive(index);
  };
  const label = active === null ? labels[0] : labels[active];
  return (
    <div className="w-full py-2">
      <div
        ref={stage}
        className="relative h-[164px] w-full"
        onPointerLeave={() => {
          if (document.activeElement && stage.current?.contains(document.activeElement)) {
            const focusedIndex = buttons.current.findIndex((button) => button === document.activeElement);
            if (focusedIndex >= 0) {
              setActive(focusedIndex);
              return;
            }
          }
          setActive(null);
        }}
      >
        <div className="absolute left-1/2 top-[68px] flex -translate-x-1/2 items-center gap-2 rounded-[19px] border border-line bg-surface p-2 shadow-lg">
          {labels.map((item, index) => (
            <button
              key={item}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              type="button"
              aria-label={item}
              aria-describedby={active === index ? tipId : undefined}
              className={`grid size-10 place-items-center rounded-xl border border-line bg-surface text-ink ${active === index ? "ring-2 ring-indigo-400/60" : ""} ${focusRing}`}
              style={{ borderRadius: 12, color: active === index ? "white" : "var(--color-ink)", background: active === index ? "#6346c9" : "var(--color-surface-3)" }}
              onBlur={() => setActive(null)}
              onPointerEnter={() => show(index)}
              onFocus={() => show(index)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setActive(null);
                  return;
                }
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                  event.preventDefault();
                  const next = (index + (event.key === "ArrowRight" ? 1 : -1) + labels.length) % labels.length;
                  setActive(next);
                  buttons.current[next]?.focus();
                }
              }}
            >
              <Icon name={icons[index]} size={18} />
            </button>
          ))}
        </div>
        <div
          ref={tip}
          id={tipId}
          role="tooltip"
          aria-hidden={active === null}
          className="pointer-events-none absolute z-20 grid h-[30px] place-items-center whitespace-nowrap rounded-[8px] bg-ink text-xs font-medium text-surface shadow"
          style={{
            left: pos.left,
            top: pos.top,
            width: pos.width,
            visibility: active === null ? "hidden" : "visible",
            opacity: active === null ? 0 : 1,
            transition: reduced ? "none" : `left ${springMs}ms cubic-bezier(.3,1.25,.4,1), top ${springMs}ms ease, width ${springMs}ms ease, opacity 120ms ease`,
          }}
        >
          <span
            aria-hidden
            className="absolute rotate-45 bg-ink"
            style={{
              width: arrow,
              height: arrow,
              left: pos.arrowLeft,
              top: pos.above ? 30 - arrow / 2 : -arrow / 2,
              borderTopColor: pos.above ? "transparent" : undefined,
              borderLeftColor: pos.above ? "transparent" : undefined,
            }}
          />
          <span className="relative z-10 w-max">{label}</span>
        </div>
      </div>
    </div>
  );
}
