"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; flyMs: number; lift: number; itemSize: number };
type Flight = { id: number; sx: number; sy: number; dx: number; dy: number; size: number };

function Headphones() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 120 120" className="size-full" aria-hidden>
      <defs>
        <linearGradient id={`band-${id}`} x2="0.3" y2="1">
          <stop stopColor="#fff2ce" />
          <stop offset=".2" stopColor="#ffac55" />
          <stop offset=".54" stopColor="#ff661e" />
          <stop offset="1" stopColor="#a52d08" />
        </linearGradient>
        <linearGradient id={`cup-${id}`} x2="1" y2=".2">
          <stop stopColor="#7c220e" />
          <stop offset=".4" stopColor="#ed5012" />
          <stop offset=".78" stopColor="#ff8841" />
          <stop offset="1" stopColor="#ffb462" />
        </linearGradient>
      </defs>
      <g transform="rotate(-16 60 60)">
        <path d="M16 72V56a44 44 0 0 1 88 0v16" fill="none" stroke="#8a3917" strokeWidth="13" />
        <path d="M15 71V53a45 45 0 0 1 90 0v18" fill="none" stroke={`url(#band-${id})`} strokeWidth="11" />
        <path d="M18 29Q33 3 61 5" fill="none" stroke="#fff0c3" strokeWidth="2" strokeLinecap="round"/>
        {[false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? "translate(120) scale(-1 1)" : undefined}>
            <g transform="rotate(-16 27 83)">
              <rect x="14" y="45" width="6" height="29" rx="3" fill="#ffc696" />
              <rect x="26" y="54" width="21" height="54" rx="10" fill="#2f2323"/>
              <rect x="31" y="55" width="12" height="52" rx="6" fill="#473838"/>
              <rect x="6" y="57" width="26" height="48" rx="12" fill={`url(#cup-${id})`} />
              <ellipse cx="14" cy="80" rx="10" ry="19" fill={`url(#band-${id})`} />
              <ellipse cx="14" cy="80" rx="7" ry="15" fill="#fc6514" stroke="#ec5014"/>
              <path d="M10 82v-4m4 8V74m4 9v-6" stroke="#ffdb99" strokeWidth="2" strokeLinecap="round"/>
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

function FlyingPiece({
  flight,
  lift,
  flyMs,
  reduced,
  onDone,
}: {
  flight: Flight;
  lift: number;
  flyMs: number;
  reduced: boolean;
  onDone: () => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced) {
      done.current();
      return;
    }
    // Sample a parabola so the tangent stays continuous through the apex.
    const frames = Array.from({ length: 33 }, (_, index) => {
      const t = index / 32;
      const y = flight.dy * t - 4 * lift * t * (1 - t);
      return {
        transform: `translate(${flight.dx * t}px, ${y}px) scale(${1 - .6 * t * t})`,
        opacity: Math.min(1, (1 - t) * 12),
      };
    });
    const animation = node.animate(frames, {
      duration: flyMs, easing: "cubic-bezier(.25,.5,.54,.98)", fill: "forwards",
    });
    let cancelled = false;
    animation.onfinish = () => {
      if (!cancelled) done.current();
    };
    return () => {
      cancelled = true;
      animation.cancel();
    };
  }, [flight, flyMs, lift, reduced]);
  return (
    <span
      ref={ref}
      className="pointer-events-none absolute z-10 block rounded-full bg-[#ffbd7c] shadow-[0_0_0_2px_white,0_3px_10px_#f76922]"
      style={{ left: flight.sx, top: flight.sy, width: flight.size, height: flight.size }}
    >
      <Headphones />
    </span>
  );
}

export function FlyToCart({ zh, flyMs, lift, itemSize }: Props) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const product = useRef<HTMLButtonElement>(null);
  const cart = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [flights, setFlights] = useState<Flight[]>([]);
  const serial = useRef(0);
  useEffect(() => {
    if (!count || reduced) return;
    const animation = cart.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.18) rotate(8deg)" }, { transform: "scale(1)" }],
      { duration: 280, easing: "ease-out" },
    );
    return () => animation?.cancel();
  }, [count, reduced]);

  const add = () => {
    const cartBox = cart.current?.getBoundingClientRect();
    let flight: Flight | null = null;
    if (cartBox && product.current && stage.current) {
      const productBox = product.current.getBoundingClientRect();
      const stageBox = stage.current.getBoundingClientRect();
      const visible = cartBox.bottom > 0 && cartBox.top < window.innerHeight && cartBox.right > 0 && cartBox.left < window.innerWidth;
      if (visible && !reduced) {
        serial.current += 1;
        flight = {
          id: serial.current,
          sx: productBox.left + productBox.width / 2 - stageBox.left - itemSize / 2,
          sy: productBox.top + productBox.height / 2 - stageBox.top - itemSize / 2,
          dx: cartBox.left + cartBox.width / 2 - (productBox.left + productBox.width / 2),
          dy: cartBox.top + cartBox.height / 2 - (productBox.top + productBox.height / 2),
          size: itemSize,
        };
      }
    }
    if (flight) {
      setFlights((items) => [...items, flight]);
    } else {
      setCount((value) => value + 1);
    }
  };
  return (
    <div ref={stage} className="relative flex h-[186px] w-full items-end justify-between gap-2 px-2 pb-2">
      {flights.map((flight) => (
        <FlyingPiece
          key={flight.id}
          flight={flight}
          lift={lift}
          flyMs={flyMs}
          reduced={reduced}
          onDone={() => {
            setFlights((items) => items.filter((item) => item.id !== flight.id));
            setCount((value) => value + 1);
          }}
        />
      ))}
      <button
        ref={product}
        type="button"
        className={`group flex h-[166px] w-[60%] flex-col items-center justify-end rounded-[20px] ${focusRing}`}
        style={{ background: "#ffdab2", padding: 8, boxShadow: "0 8px 18px -12px #511d08a0" }}
        onClick={add}
      >
        <span className="mb-1 block size-[108px] drop-shadow-[0_6px_4px_#772d1445] motion-safe:transition-transform motion-safe:group-hover:-rotate-6 motion-safe:group-active:scale-90">
          <Headphones />
        </span>
        <span className="flex h-9 w-full items-center justify-center gap-1 rounded-xl bg-[#402318] text-xs font-semibold text-white">
          <Icon name="plus" size={15} />{zh ? "加入购物车" : "Add to cart"}
        </span>
      </button>
      <div ref={cart} className="relative mr-2 grid size-[54px] place-items-center rounded-full border border-line bg-surface text-ink shadow-md">
        <Icon name="cart" size={24} />
        <span style={{ minWidth: 22 }} className="absolute -right-1 -top-1 grid h-[22px] place-items-center rounded-full bg-[#ff8b43] px-1 text-xs font-bold tabular-nums text-[#401908]" aria-live="polite">
          {count}
        </span>
      </div>
    </div>
  );
}
