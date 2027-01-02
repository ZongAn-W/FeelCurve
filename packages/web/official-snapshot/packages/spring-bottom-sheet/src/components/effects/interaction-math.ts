export type MotionSample = { value: number; time: number };

export function clampRange(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function recentVelocity(
  samples: MotionSample[],
  windowMs = 100,
  max = 3000,
): number {
  if (samples.length < 2) return 0;
  const latest = samples[samples.length - 1];
  let earliest = latest;
  for (let index = samples.length - 2; index >= 0; index -= 1) {
    if (latest.time - samples[index].time > windowMs) break;
    earliest = samples[index];
  }
  const elapsed = latest.time - earliest.time;
  if (elapsed <= 0) return 0;
  return clampRange((latest.value - earliest.value) / elapsed, -max, max);
}

export function rubberBand(distance: number, dimension: number, constant = 0.55) {
  if (distance <= 0 || dimension <= 0) return 0;
  return (1 - 1 / ((distance * constant) / dimension + 1)) * dimension;
}

export function nearestAnchorIndex(position: number, anchors: number[]) {
  let closest = 0;
  let distance = Number.POSITIVE_INFINITY;
  anchors.forEach((anchor, index) => {
    const next = Math.abs(position - anchor);
    if (next < distance) {
      closest = index;
      distance = next;
    }
  });
  return closest;
}

export function closestStopIndex(
  position: number,
  start: number,
  end: number,
  snapCount: number,
  velocityPxPerMs = 0,
  projectionMs = 120,
) {
  const stops = Math.max(0, snapCount - 1);
  if (stops === 0 || end === start) return 0;
  const projected = position + velocityPxPerMs * projectionMs;
  const progress = (projected - start) / (end - start);
  return clampRange(Math.round(progress * stops), 0, stops);
}

export function moveArrayItem<T>(items: T[], from: number, to: number): T[] {
  if (
    from < 0 ||
    to < 0 ||
    from >= items.length ||
    to >= items.length ||
    from === to
  ) {
    return items;
  }
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
