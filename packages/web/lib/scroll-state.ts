/**
 * Programmatic scroll restores can run after the native scroll event for a
 * navigation. Notify header observers so sticky chrome matches the restored
 * offset before the next paint instead of waiting for a delayed scroll event.
 */
export const SCROLL_POSITION_SYNC = "fc:scroll-position-sync";

export function announceScrollPosition() {
  window.dispatchEvent(new Event(SCROLL_POSITION_SYNC));
}
