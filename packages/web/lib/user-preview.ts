export const DEFAULT_PREVIEW_MAX_FRAMES = 2;
export const DEFAULT_PREVIEW_BUDGET_BYTES = 900_000;

function positiveInt(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export function previewConfigFrom(env: Record<string, string | undefined>) {
  return {
    maxFrames: positiveInt(env.NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES, DEFAULT_PREVIEW_MAX_FRAMES),
    budgetBytes: positiveInt(
      env.NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES,
      DEFAULT_PREVIEW_BUDGET_BYTES,
    ),
  };
}

export const userPreviewConfig = previewConfigFrom({
  NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES: process.env.NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES,
  NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES: process.env.NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES,
});

export function packageBytes(spec: { jsBytes?: number | null; cssBytes?: number | null }) {
  return (spec.jsBytes ?? 0) + (spec.cssBytes ?? 0);
}

export function previewFitsBudget(
  bytes: { jsBytes?: number | null; cssBytes?: number | null },
  budget = userPreviewConfig.budgetBytes,
) {
  return packageBytes(bytes) <= budget;
}

/** Shared per-document budget so cards cannot all create a frame at once. */
export class PreviewSlots {
  private active = 0;
  private listeners = new Set<() => void>();
  constructor(readonly limit: number) {}
  tryAcquire(): (() => void) | null {
    if (this.active >= this.limit) return null;
    this.active += 1;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.active -= 1;
      for (const listener of [...this.listeners]) listener();
    };
  }
  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  get count() {
    return this.active;
  }
}

export const previewSlots = new PreviewSlots(userPreviewConfig.maxFrames);
