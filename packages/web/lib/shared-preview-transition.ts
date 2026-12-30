type PreviewRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type PreviewDirection = "forward" | "back";

type PendingFlight = {
  slug: string;
  direction: PreviewDirection;
  overlay: HTMLDivElement;
  hideStyle: HTMLStyleElement;
  sourceRect: PreviewRect;
  navigationTimer: number;
  revealTimer: number;
  finishTimer: number;
  flightAnimation?: Animation;
  fadeAnimation?: Animation;
  target?: HTMLElement;
  targetVisibility?: string;
  revealed: boolean;
};

const FLIGHT_ATTRIBUTE = "data-fc-preview-flight";
const FORWARD_DURATION = 560;
const BACK_DURATION = 520;
const REVEAL_DURATION = 170;
const NAVIGATION_TIMEOUT = 3200;
const FLIGHT_EASING = "cubic-bezier(0.45, 0.05, 0.2, 1)";

let pending: PendingFlight | null = null;

function prefersReducedMotion() {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function escapeAttributeValue(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function isPlainPrimaryClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}) {
  return event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey;
}

function clearDocumentHide(state: PendingFlight) {
  if (state.hideStyle.isConnected) state.hideStyle.remove();
  if (document.documentElement.getAttribute(FLIGHT_ATTRIBUTE) === state.slug) {
    document.documentElement.removeAttribute(FLIGHT_ATTRIBUTE);
  }
}

function restoreTarget(state: PendingFlight) {
  if (!state.target || state.targetVisibility === undefined) return;
  state.target.style.visibility = state.targetVisibility;
  state.targetVisibility = undefined;
}

function clearTimers(state: PendingFlight) {
  window.clearTimeout(state.navigationTimer);
  window.clearTimeout(state.revealTimer);
  window.clearTimeout(state.finishTimer);
}

function disposeFlight(state: PendingFlight) {
  if (pending !== state) return;
  pending = null;
  clearTimers(state);
  state.flightAnimation?.cancel();
  state.fadeAnimation?.cancel();
  restoreTarget(state);
  clearDocumentHide(state);
  state.overlay.remove();
}

function revealTarget(state: PendingFlight) {
  if (pending !== state || state.revealed) return;
  state.revealed = true;
  restoreTarget(state);
  if (typeof state.overlay.animate !== "function") {
    state.overlay.style.opacity = "0";
    return;
  }
  state.fadeAnimation = state.overlay.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    {
      duration: REVEAL_DURATION,
      easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      fill: "both",
    },
  );
}

function copyRuntimeState(source: HTMLElement, clone: HTMLElement) {
  const sources: Element[] = [source, ...Array.from(source.querySelectorAll("*"))];
  const clones: Element[] = [clone, ...Array.from(clone.querySelectorAll("*"))];
  const count = Math.min(sources.length, clones.length);

  for (let index = 0; index < count; index += 1) {
    const from = sources[index];
    const to = clones[index];
    if (!from || !to) continue;

    if (from instanceof HTMLCanvasElement && to instanceof HTMLCanvasElement) {
      try {
        if (from.width > 0 && from.height > 0) {
          to.getContext("2d")?.drawImage(from, 0, 0);
        }
      } catch {
        // WebGL and tainted canvases cannot be copied through a 2D context.
      }
    } else if (from instanceof HTMLInputElement && to instanceof HTMLInputElement) {
      to.value = from.value;
      to.checked = from.checked;
    } else if (
      from instanceof HTMLTextAreaElement &&
      to instanceof HTMLTextAreaElement
    ) {
      to.value = from.value;
    } else if (from instanceof HTMLSelectElement && to instanceof HTMLSelectElement) {
      to.value = from.value;
    } else if (from instanceof HTMLVideoElement && to instanceof HTMLVideoElement) {
      try {
        to.currentTime = from.currentTime;
        if (!from.paused) void to.play().catch(() => undefined);
      } catch {
        // Ignore media syncing failures on detached clones.
      }
    }

    if (
      from instanceof HTMLElement &&
      to instanceof HTMLElement &&
      (from.scrollTop || from.scrollLeft)
    ) {
      to.scrollTop = from.scrollTop;
      to.scrollLeft = from.scrollLeft;
    }
  }
}

function createOverlay(
  source: HTMLElement,
  rect: PreviewRect,
  direction: PreviewDirection,
  duration: number,
) {
  const overlay = document.createElement("div");
  overlay.className = "fc-preview-flight";
  overlay.dataset.direction = direction;
  overlay.setAttribute("aria-hidden", "true");
  overlay.inert = true;
  overlay.style.left = `${rect.left}px`;
  overlay.style.top = `${rect.top}px`;
  overlay.style.width = `${rect.width}px`;
  overlay.style.height = `${rect.height}px`;
  overlay.style.borderRadius = getComputedStyle(source).borderRadius || "14px";
  overlay.style.transformOrigin = "0 0";
  overlay.style.opacity = "1";
  overlay.style.setProperty("--fc-flight-ms", `${duration}ms`);

  // Keep library-only demo styling on the clone without inheriting the
  // catalog section's padding, border, or page background.
  const scope = source.closest<HTMLElement>("#effects");
  let host: HTMLElement = overlay;
  if (scope?.className) {
    const wrapper = document.createElement("div");
    wrapper.className = scope.className;
    wrapper.style.position = "absolute";
    wrapper.style.inset = "0";
    wrapper.style.display = "block";
    wrapper.style.width = "100%";
    wrapper.style.height = "100%";
    wrapper.style.minHeight = "0";
    wrapper.style.margin = "0";
    wrapper.style.padding = "0";
    wrapper.style.border = "0";
    wrapper.style.background = "transparent";
    wrapper.style.boxShadow = "none";
    wrapper.style.overflow = "hidden";
    wrapper.style.transform = "none";
    wrapper.style.borderRadius = "inherit";
    wrapper.style.zIndex = "0";
    overlay.appendChild(wrapper);
    host = wrapper;
  }

  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-effect-preview");
  clone.removeAttribute("autofocus");
  clone.querySelectorAll("[data-effect-preview]").forEach((node) => {
    node.removeAttribute("data-effect-preview");
  });
  clone.querySelectorAll("[autofocus]").forEach((node) => {
    node.removeAttribute("autofocus");
  });
  clone.style.width = "100%";
  clone.style.height = "100%";
  clone.style.maxWidth = "none";
  clone.style.minHeight = "0";
  clone.style.margin = "0";
  clone.style.aspectRatio = "auto";
  clone.style.borderRadius = "inherit";
  clone.style.transform = "none";
  clone.style.pointerEvents = "none";
  host.appendChild(clone);

  return { overlay, clone };
}

function attemptComplete(
  state: PendingFlight,
  element: HTMLElement,
  attempt: number,
) {
  if (pending !== state || state.flightAnimation) return;

  const target = element.getBoundingClientRect();
  if (target.width <= 0 || target.height <= 0) {
    if (attempt < 8) {
      window.requestAnimationFrame(() => attemptComplete(state, element, attempt + 1));
    } else {
      disposeFlight(state);
    }
    return;
  }

  window.clearTimeout(state.navigationTimer);
  state.target = element;
  state.targetVisibility = element.style.visibility;
  element.style.visibility = "hidden";
  clearDocumentHide(state);

  const from = state.sourceRect;
  const fromRadius = parseFloat(getComputedStyle(state.overlay).borderRadius) || 0;
  const toRadius = parseFloat(getComputedStyle(element).borderRadius) || fromRadius;
  const duration = state.direction === "back" ? BACK_DURATION : FORWARD_DURATION;
  const scaleX = target.width / from.width;
  const scaleY = target.height / from.height;
  const translateX = target.left - from.left;
  const translateY = target.top - from.top;
  state.overlay.style.setProperty("--fc-flight-ms", `${duration}ms`);

  if (typeof state.overlay.animate === "function") {
    try {
      state.flightAnimation = state.overlay.animate(
        [
          {
            transform: "translate3d(0, 0, 0) scale(1, 1)",
            borderRadius: `${fromRadius}px`,
            filter: "blur(1px) saturate(0.9)",
          },
          {
            transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scaleX}, ${scaleY})`,
            borderRadius: `${toRadius}px`,
            filter: "blur(0) saturate(1)",
          },
        ],
        { duration, easing: FLIGHT_EASING, fill: "both" },
      );
    } catch {
      // Fall through to an immediate handoff below.
    }
  }

  if (!state.flightAnimation) {
    revealTarget(state);
    disposeFlight(state);
    return;
  }

  const revealDelay = Math.max(0, duration - REVEAL_DURATION);
  state.revealTimer = window.setTimeout(() => revealTarget(state), revealDelay);
  state.finishTimer = window.setTimeout(() => disposeFlight(state), duration + 40);
}

/**
 * Lift a preview into a fixed overlay before route navigation starts. The
 * overlay stays above both routes until the destination preview reports in.
 */
export function beginSharedPreview(
  slug: string,
  element?: Element | null,
  direction: PreviewDirection = "forward",
) {
  if (typeof window === "undefined" || typeof document === "undefined" || !slug) {
    return;
  }
  if (prefersReducedMotion()) {
    if (pending) disposeFlight(pending);
    return;
  }

  const source = element instanceof HTMLElement
    ? element
    : document.querySelector<HTMLElement>(
      `[data-effect-preview="${escapeAttributeValue(slug)}"]`,
    );
  if (!(source instanceof HTMLElement)) return;

  const rect = source.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  if (pending) disposeFlight(pending);

  const duration = direction === "back" ? BACK_DURATION : FORWARD_DURATION;
  const { overlay, clone } = createOverlay(source, rect, direction, duration);

  const hideStyle = document.createElement("style");
  hideStyle.dataset.fcPreviewHide = "";
  hideStyle.textContent =
    `html[${FLIGHT_ATTRIBUTE}] [data-effect-preview="${escapeAttributeValue(slug)}"]` +
    " { visibility: hidden !important; }";
  document.head.appendChild(hideStyle);
  document.documentElement.setAttribute(FLIGHT_ATTRIBUTE, slug);

  document.body.appendChild(overlay);
  copyRuntimeState(source, clone);

  const state: PendingFlight = {
    slug,
    direction,
    overlay,
    hideStyle,
    sourceRect: {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    },
    navigationTimer: 0,
    revealTimer: 0,
    finishTimer: 0,
    revealed: false,
  };
  state.navigationTimer = window.setTimeout(() => disposeFlight(state), NAVIGATION_TIMEOUT);
  pending = state;
}

/**
 * Finish the flight once the destination preview has mounted. The destination
 * element is measured in its settled layout and stays hidden until the clone
 * arrives, so no intermediate frame shows two previews.
 */
export function completeSharedPreview(
  slug: string,
  element: HTMLElement | null,
  direction: PreviewDirection,
) {
  if (typeof window === "undefined") return;
  const state = pending;
  if (!state || !(element instanceof HTMLElement)) return;
  if (state.slug !== slug) return;
  if (state.direction !== direction) {
    disposeFlight(state);
    return;
  }
  if (state.flightAnimation) return;
  attemptComplete(state, element, 0);
}

function handlePreviewPopstate() {
  if (window.location.pathname !== "/effects") return;
  // The detail route is still mounted when popstate fires, so its hidden
  // overlay attribute lets the clone start before the router swaps pages.
  const source = Array.from(
    document.querySelectorAll<HTMLElement>("[data-effect-preview]"),
  ).find((node) => {
    const value = node.dataset.effectPreview;
    return Boolean(value) && value !== "true" && value !== "false";
  });
  const slug = source?.dataset.effectPreview;
  if (source && slug) beginSharedPreview(slug, source, "back");
}

// Register while the client module loads, before the App Router attaches its
// own popstate listener and synchronously unmounts the detail route.
if (typeof window !== "undefined") {
  window.addEventListener("popstate", handlePreviewPopstate);
}
