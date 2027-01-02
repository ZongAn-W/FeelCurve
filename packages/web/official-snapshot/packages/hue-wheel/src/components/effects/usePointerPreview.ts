"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

// Preview one gesture locally. Only pointerup may change the caller's value.
export function usePointerPreview<T>(
  value: T,
  sample: (event: PointerEvent<HTMLElement>, start: { x: number; y: number }) => T,
  commit: (value: T) => void,
) {
  const active = useRef<{ id: number; node: HTMLElement; x: number; y: number } | null>(null);
  const [preview, setPreview] = useState<T | null>(null);

  function cancel() {
    const drag = active.current;
    if (!drag) return;
    active.current = null;
    setPreview(null);
    if (drag.node.hasPointerCapture(drag.id)) drag.node.releasePointerCapture(drag.id);
  }

  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);

  function abort(event: PointerEvent<HTMLElement>) {
    if (active.current?.id === event.pointerId) cancel();
  }

  return {
    current: preview ?? value,
    dragging: preview !== null,
    cancel,
    events: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (active.current || !event.isPrimary || event.button !== 0) return;
        const node = event.currentTarget;
        node.focus({ preventScroll: true });
        node.setPointerCapture(event.pointerId);
        active.current = { node, id: event.pointerId, x: event.clientX, y: event.clientY };
        setPreview(sample(event, active.current));
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        if (active.current?.id === event.pointerId) setPreview(sample(event, active.current));
      },
      onPointerUp(event: PointerEvent<HTMLElement>) {
        if (active.current?.id !== event.pointerId) return;
        const next = sample(event, active.current);
        cancel();
        commit(next);
      },
      onPointerCancel: abort,
      onLostPointerCapture: abort,
      onBlur: cancel,
      onKeyDownCapture(event: React.KeyboardEvent) {
        if (event.key === "Escape") cancel();
      },
    },
  };
}
