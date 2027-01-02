"use client";

import { useEffect, useRef, useState } from "react";
import { SceneArt } from "./SceneArt";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; panels: number; expandMs: number; inactive: number };

const PANELS_ZH = [
  { title: "海岸", subtitle: "听潮起落" },
  { title: "森林", subtitle: "沿林间慢行" },
  { title: "城市", subtitle: "看灯火流转" },
  { title: "沙漠", subtitle: "追一场落日" },
  { title: "雪山", subtitle: "踏雪线而上" },
];

const PANELS_EN = [
  { title: "Coast", subtitle: "Listen to the tide" },
  { title: "Forest", subtitle: "Walk the slow trail" },
  { title: "City", subtitle: "Watch the lights move" },
  { title: "Desert", subtitle: "Chase a low sun" },
  { title: "Alpine", subtitle: "Climb the snow line" },
];

export function ExpandingPanels({ zh, panels, expandMs, inactive }: Props) {
  const reduced = useReducedMotion();
  const count = Math.round(clamp(panels, 3, 5));
  const items = (zh ? PANELS_ZH : PANELS_EN).slice(0, count);
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(300);
  const row = useRef<HTMLDivElement>(null);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const safeActive = clamp(active, 0, count - 1);
  const duration = clamp(expandMs, 0, 2000);
  const share = clamp(inactive, 20, 70);
  const gap = 6;
  useEffect(() => {
    setActive((current) => Math.min(current, count - 1));
  }, [count]);
  useEffect(() => {
    const node = row.current;
    if (!node) return;
    const measure = () => setWidth(Math.max(160, node.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const inner = Math.max(0, width - gap * (count - 1));
  const narrow = (inner / count) * (share / 100);
  const wide = Math.max(0, inner - narrow * (count - 1));
  const select = (index: number) => {
    setActive(index);
    refs.current[index]?.focus({ preventScroll: true });
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      select((index + direction + count) % count);
    }
  };
  return (
    <div className="w-full py-1">
      <div ref={row} className="flex h-[170px] w-full items-stretch overflow-hidden rounded-2xl" style={{ gap }}>
        {items.map((item, index) => {
          const isActive = safeActive === index;
          return (
            <button
              key={item.title}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              aria-expanded={isActive}
              aria-label={`${item.title}，${item.subtitle}`}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onClick={() => setActive(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`group relative h-full shrink-0 overflow-hidden rounded-[12px] text-left text-white outline-none ${focusRing}`}
              style={{
                width: isActive ? wide : narrow,
                minWidth: 0,
                color: "white",
                transition: reduced ? "none" : `width ${duration}ms cubic-bezier(.2,.75,.2,1)`,
                willChange: "width",
              }}
            >
              <SceneArt scene={[0, 5, 4, 1, 2][index]} />
              <span
                aria-hidden={!isActive}
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/30 to-transparent px-3 pb-3 pt-10"
                style={{
                  opacity: isActive ? 1 : 0,
                  transition: reduced ? "none" : `opacity ${duration}ms ease`,
                }}
              >
                <span className="block whitespace-nowrap text-[17px] font-semibold leading-tight">{item.title}</span>
                {wide >= 138 && <span className="mt-1 block whitespace-nowrap text-xs text-white/90">{item.subtitle}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
