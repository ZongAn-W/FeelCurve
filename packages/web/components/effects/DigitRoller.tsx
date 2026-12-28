"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { DIGIT_ROLLER } from "@/content/effects/digit-roller/constants";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const C = DIGIT_ROLLER;
const ROW_EM = C.display.rowEm;

/** the strip repeats 0–9; the longest trip (3 laps) needs row 49 */
const DIGITS = Array.from(
  { length: C.strip.rows },
  (_, index) => index % C.strip.digitsPerLap,
);

/* ------------------------------------------------------------------ */
/* cubic-bezier(0.16, 1, 0.3, 1), solved with Newton-Raphson          */
/* ------------------------------------------------------------------ */

/** one coordinate of a cubic bezier curve at parameter t */
function bezierValue(t: number, p1: number, p2: number): number {
  const inverse = 1 - t;
  return (
    3 * inverse * inverse * t * p1 + 3 * inverse * t * t * p2 + t * t * t
  );
}

/** d/dt of the same coordinate, used by Newton-Raphson */
function bezierSlope(t: number, p1: number, p2: number): number {
  const inverse = 1 - t;
  return (
    3 * inverse * inverse * p1 +
    6 * inverse * t * (p2 - p1) +
    3 * t * t * (1 - p2)
  );
}

/**
 * Eased progress for `cubic-bezier(0.16, 1, 0.3, 1)`: solve x(t) = progress
 * for t with Newton-Raphson, then return y(t).
 */
function cubicBezierProgress(progress: number): number {
  const x = Math.min(1, Math.max(0, progress));
  if (x <= 0 || x >= 1) return x;

  let t = x;
  for (let i = 0; i < C.solver.maxIterations; i += 1) {
    const error = bezierValue(t, C.curve.x1, C.curve.x2) - x;
    if (Math.abs(error) < C.solver.epsilon) break;
    const slope = bezierSlope(t, C.curve.x1, C.curve.x2);
    if (slope <= 0) break;
    const next = t - error / slope;
    // Newton can shoot outside [0, 1]; restart from the linear guess instead
    t = next > 0 && next < 1 ? next : x;
  }

  return bezierValue(t, C.curve.y1, C.curve.y2);
}

/* ------------------------------------------------------------------ */
/* formatting and geometry                                             */
/* ------------------------------------------------------------------ */

const DIGIT = /^[0-9]$/;

export function formatDigitRollerValue(value: number | string): string {
  if (typeof value === "string") return value;
  if (!Number.isFinite(value)) return String(value);

  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  const body = Math.abs(rounded).toString();
  return `${sign}${body.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** write the fractional row offset; em keeps it correct at any font-size */
function setStripOffset(strip: HTMLSpanElement, offset: number): void {
  strip.style.transform = `translate3d(0, ${-offset * ROW_EM}em, 0)`;
}

/**
 * The smallest row ≥ from + cycles laps that shows `digit`. Because the strip
 * repeats every ten rows, adding ten is invisible at the destination.
 */
function targetRow(from: number, digit: number, cycles: number): number {
  const laps = Math.max(1, Math.round(cycles));
  const steps = Math.ceil(
    (from + C.strip.digitsPerLap * laps - digit) / C.strip.digitsPerLap,
  );
  return digit + C.strip.digitsPerLap * Math.max(1, steps);
}

/* ------------------------------------------------------------------ */
/* styles                                                              */
/* ------------------------------------------------------------------ */

const STYLES = `
.fc-digit-roller {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  color: var(--demo-text, ${C.display.color});
  font-size: ${C.display.fontSize}px;
  font-weight: ${C.display.fontWeight};
  letter-spacing: ${C.display.letterSpacing};
  line-height: ${C.display.lineHeight};
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1, "lnum" 1;
}
.fc-digit-roller-reels {
  display: inline-flex;
  align-items: stretch;
}
.fc-digit-roller-digit {
  position: relative;
  display: inline-flex;
  flex: none;
  width: ${C.display.windowWidthCh}ch;
  height: ${ROW_EM}em;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 ${C.display.maskTop}%, #000 ${C.display.maskBottom}%, transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 ${C.display.maskTop}%, #000 ${C.display.maskBottom}%, transparent 100%);
}
.fc-digit-roller-strip {
  display: block;
  width: 100%;
  will-change: transform;
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
}
.fc-digit-roller-row {
  display: flex;
  align-items: center;
  justify-content: center;
  height: ${ROW_EM}em;
  line-height: 1;
}
.fc-digit-roller-static {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: ${ROW_EM}em;
  padding: 0 0.03em;
  line-height: 1;
}
.fc-digit-roller-digit--enter {
  animation: fc-digit-roller-enter var(--fc-roll, 900ms) linear both;
}
.fc-digit-roller-digit--exit {
  animation: fc-digit-roller-exit var(--fc-roll, 900ms) linear both;
}
@keyframes fc-digit-roller-enter {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes fc-digit-roller-exit {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
.fc-digit-roller-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  border: 0;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}
`;

/* ------------------------------------------------------------------ */
/* one reel                                                            */
/* ------------------------------------------------------------------ */

type RollingDigitProps = {
  digit: number;
  /** the formatted value; every change starts a fresh roll */
  rollKey: string;
  /** this digit's own tween length in ms */
  duration: number;
  /** this digit's start offset in ms */
  delay: number;
  /** minimum full laps */
  cycles: number;
  /** whether this digit changed in carry mode; ignored by the default mode */
  active?: boolean;
  /** 1 rolls upward, -1 rolls downward (carry mode only) */
  direction?: 1 | -1;
  /** newly added high-order slot fades in */
  entering?: boolean;
  /** system reduced-motion preference, updated live */
  reduced: boolean;
};

function RollingDigit({
  digit,
  rollKey,
  duration,
  delay,
  cycles,
  active = true,
  direction = 1,
  entering = false,
  reduced,
}: RollingDigitProps) {
  const stripRef = useRef<HTMLSpanElement | null>(null);
  const offsetRef = useRef(digit);
  const frameRef = useRef<number | null>(null);
  const mountedRef = useRef(false);
  const lastRollKeyRef = useRef(rollKey);
  const optionsRef = useRef({ duration, delay, cycles });
  optionsRef.current = { duration, delay, cycles };

  // the server and the first paint already show the resting digit
  const initialDigitRef = useRef(digit);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;

    const firstMount = !mountedRef.current;
    mountedRef.current = true;

    if (firstMount || lastRollKeyRef.current === rollKey) {
      offsetRef.current = digit;
      setStripOffset(strip, digit);
      return;
    }
    lastRollKeyRef.current = rollKey;

    if (!active) {
      offsetRef.current = digit;
      setStripOffset(strip, digit);
      return;
    }

    const {
      duration: span,
      delay: digitDelay,
      cycles: laps,
    } = optionsRef.current;

    // A retarget can be mid-row. Rebasing by ten rows is visually identical
    // because the strip repeats, and keeps every destination in range.
    let from = offsetRef.current % C.strip.digitsPerLap;
    if (from < 0) from += C.strip.digitsPerLap;
    offsetRef.current = from;
    setStripOffset(strip, from);

    if (span <= 0 || reduced || prefersReducedMotion()) {
      offsetRef.current = digit;
      setStripOffset(strip, digit);
      return;
    }

    let startRow = from;
    let to: number;
    if (direction < 0) {
      let reverse = digit + C.strip.digitsPerLap * Math.floor(
        (from - C.strip.digitsPerLap * laps - digit) /
          C.strip.digitsPerLap,
      );
      const lift = C.strip.digitsPerLap * Math.ceil(-reverse / C.strip.digitsPerLap);
      if (lift) {
        reverse += lift;
        startRow += lift;
        offsetRef.current = startRow;
        setStripOffset(strip, startRow);
      }
      to = Math.min(C.strip.rows - 1, reverse);
    } else {
      to = targetRow(from, digit, laps);
    }
    const startAt = performance.now() + Math.max(0, digitDelay);

    const tick = (now: number) => {
      if (prefersReducedMotion()) {
        offsetRef.current = digit;
        setStripOffset(strip, digit);
        frameRef.current = null;
        return;
      }
      if (now < startAt) {
        frameRef.current = requestAnimationFrame(tick);
        return;
      }

      const progress = Math.min(1, Math.max(0, (now - startAt) / span));
      const eased = cubicBezierProgress(progress);
      const offset =
        progress >= 1 ? to : startRow + (to - startRow) * eased;

      offsetRef.current = offset;
      setStripOffset(strip, offset);

      if (progress >= 1) {
        // row `to` and row `digit` show the same glyph
        offsetRef.current = digit;
        setStripOffset(strip, digit);
        frameRef.current = null;
        return;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [rollKey, digit, reduced]);

  return (
    <span
      className={`fc-digit-roller-digit${entering ? " fc-digit-roller-digit--enter" : ""}`}
      style={entering ? ({ "--fc-roll": `${duration}ms` } as CSSProperties) : undefined}
    >
      <span
        ref={stripRef}
        className="fc-digit-roller-strip"
        style={{
          transform: `translate3d(0, ${-initialDigitRef.current * ROW_EM}em, 0)`,
        }}
      >
        {DIGITS.map((rowDigit, index) => (
          <span key={index} className="fc-digit-roller-row">
            {rowDigit}
          </span>
        ))}
      </span>
    </span>
  );
}

/** a vanished high-order slot keeps its column while its old digit fades out */
function ExitingDigit({
  digit,
  duration,
  reduced,
  onDone,
}: {
  digit: number;
  duration: number;
  reduced: boolean;
  onDone: () => void;
}) {
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (reduced || duration <= 0) {
      doneRef.current();
      return;
    }
    const timer = window.setTimeout(() => doneRef.current(), duration + 40);
    return () => window.clearTimeout(timer);
  }, [duration, reduced]);

  if (reduced) return null;

  return (
    <span
      className="fc-digit-roller-digit fc-digit-roller-digit--exit"
      style={{ "--fc-roll": `${duration}ms` } as CSSProperties}
    >
      <span
        className="fc-digit-roller-strip"
        style={{ transform: `translate3d(0, ${-digit * ROW_EM}em, 0)` }}
      >
        <span className="fc-digit-roller-row">{digit}</span>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* public component                                                    */
/* ------------------------------------------------------------------ */

export type DigitRollerProps = {
  /** number (rounded + grouped) or an already formatted string */
  value: number | string;
  /** total roll time from the first start to the last settle, in ms */
  duration?: number;
  /** delay between neighbouring digits, in ms */
  stagger?: number;
  /** minimum number of full 0–9 laps each digit travels */
  cycles?: number;
  /** non-negative integers roll changed places low-to-high; default keeps every digit */
  carry?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function DigitRoller({
  value,
  duration = C.defaults.duration,
  stagger = C.defaults.stagger,
  cycles = C.defaults.cycles,
  carry = C.defaults.carry,
  className = "",
  style,
}: DigitRollerProps) {
  const reduced = useReducedMotion();
  const [, forceCarryRender] = useState(0);
  const text = formatDigitRollerValue(value);
  const chars = Array.from(text);
  const digitCount = chars.filter((char) => DIGIT.test(char)).length;

  const safeDuration = Number.isFinite(duration)
    ? Math.max(0, duration)
    : C.defaults.duration;
  const safeStagger = Number.isFinite(stagger)
    ? Math.max(0, stagger)
    : C.defaults.stagger;
  const safeCycles = Number.isFinite(cycles)
    ? Math.min(
        C.strip.maxCycles,
        Math.max(1, Math.round(cycles)),
      )
    : C.defaults.cycles;

  const carryEligible =
    carry &&
    typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= 0;
  const previousCarryTextRef = useRef<string | null>(null);
  const previousCarryValueRef = useRef<number | null>(null);
  const oldCarryText = carryEligible ? previousCarryTextRef.current : null;
  const digitsOf = (source: string) =>
    Array.from(source).filter((char) => DIGIT.test(char));
  const carryDigits = carryEligible ? digitsOf(text) : [];
  const oldDigits = oldCarryText ? digitsOf(oldCarryText) : null;
  const carryDirection: 1 | -1 =
    previousCarryValueRef.current !== null &&
    typeof value === "number" &&
    value < previousCarryValueRef.current
      ? -1
      : 1;
  const carryActive: boolean[] = carryDigits.map((digit, index) => {
    if (!oldDigits) return false;
    const fromRight = carryDigits.length - 1 - index;
    const oldDigit =
      fromRight < oldDigits.length ? oldDigits[oldDigits.length - 1 - fromRight] : null;
    return oldDigit === null || oldDigit !== digit;
  });
  const carryEntering: boolean[] = carryDigits.map((_, index) => {
    if (!oldDigits) return false;
    const fromRight = carryDigits.length - 1 - index;
    return fromRight >= oldDigits.length;
  });
  const carryActiveIndexes = carryActive.flatMap((active, index) =>
    active ? [index] : [],
  );
  const carryActiveCount = carryActiveIndexes.length;
  const carryDelayByIndex = new Map<number, number>();
  const carryPerDigitDelay =
    carryActiveCount > 1
      ? Math.min(
          safeStagger * (carryActiveCount - 1),
          safeDuration * C.timing.maxDelayRatio,
        ) /
        (carryActiveCount - 1)
      : 0;
  for (const index of carryActiveIndexes) {
    const toRight = carryActiveIndexes.filter((other) => other > index).length;
    carryDelayByIndex.set(index, toRight * carryPerDigitDelay);
  }

  const maxDelay =
    (carryEligible ? carryActiveCount : digitCount) > 1
      ? Math.min(
          safeStagger * ((carryEligible ? carryActiveCount : digitCount) - 1),
          safeDuration * C.timing.maxDelayRatio,
        )
      : 0;
  const perDigitDelay =
    (carryEligible ? carryActiveCount : digitCount) > 1
      ? maxDelay / ((carryEligible ? carryActiveCount : digitCount) - 1)
      : 0;
  const span = Math.max(0, safeDuration - maxDelay);

  useEffect(() => {
    previousCarryTextRef.current = carryEligible ? text : null;
    previousCarryValueRef.current =
      carryEligible && typeof value === "number" ? value : null;
  }, [carryEligible, text, value]);

  let digitOrdinal = 0;
  const handleCarryExit = () => forceCarryRender((tick) => tick + 1);

  let reels: ReactNode;
  if (carryEligible) {
    const oldLength = oldDigits?.length ?? 0;
    const topPlace = Math.max(carryDigits.length, oldLength, 1) - 1;
    const items: ReactNode[] = [];
    for (let place = topPlace; place >= 0; place -= 1) {
      if (place < topPlace && (place + 1) % 3 === 0) {
        items.push(
          <span key={`sep-${place}`} className="fc-digit-roller-static">
            ,
          </span>,
        );
      }
      if (place >= carryDigits.length) {
        const oldDigit = oldDigits?.[oldDigits.length - 1 - place];
        if (oldDigit !== undefined) {
          items.push(
            <ExitingDigit
              key={`place-${place}`}
              digit={Number(oldDigit)}
              duration={span}
              reduced={reduced}
              onDone={handleCarryExit}
            />,
          );
        }
        continue;
      }
      const ordinal = carryDigits.length - 1 - place;
      const delay = carryDelayByIndex.get(ordinal) ?? 0;
      items.push(
        <RollingDigit
          key={`place-${place}`}
          digit={Number(carryDigits[ordinal])}
          rollKey={text}
          duration={span}
          delay={delay}
          cycles={safeCycles}
          active={carryActive[ordinal]}
          direction={carryDirection}
          entering={carryEntering[ordinal]}
          reduced={reduced}
        />,
      );
    }
    reels = items;
  } else {
    reels = chars.map((char, index) => {
      if (!DIGIT.test(char)) {
        return (
          <span key={index} className="fc-digit-roller-static">
            {char}
          </span>
        );
      }

      const ordinal = digitOrdinal;
      digitOrdinal += 1;

      return (
        <RollingDigit
          key={index}
          digit={Number(char)}
          rollKey={text}
          duration={span}
          delay={ordinal * perDigitDelay}
          cycles={safeCycles}
          reduced={reduced}
        />
      );
    });
  }

  return (
    <span
      data-digit-roller=""
      className={`fc-digit-roller ${className}`.trim()}
      style={style}
    >
      <style>{STYLES}</style>
      <span className="fc-digit-roller-sr">{text}</span>
      <span
        className="fc-digit-roller-reels"
        aria-hidden="true"
        style={
          carryEligible && oldDigits
            ? {
                minWidth: `${Math.max(carryDigits.length, oldDigits.length) * C.display.windowWidthCh}ch`,
              }
            : undefined
        }
      >
        {reels}
      </span>
    </span>
  );
}
