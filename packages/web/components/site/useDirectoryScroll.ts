import { useEffect, type RefObject } from "react";

const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));

// Center the range on whole name rows, including when the panel fits an
// even number of names and the workbench highlights just one.
export function directoryOffset(first: number, end: number, capacity: number, line: number, padding: number) {
  const rows = Math.max(1, Math.round((capacity - padding * 2) / line));
  return padding + (Math.round((first + end - rows) / 2) + rows / 2) * line - capacity / 2;
}

export function useDirectoryScroll(
  directoryRef: RefObject<HTMLElement | null>,
  gridRef: RefObject<HTMLDivElement | null> | undefined,
  order: string,
) {
  useEffect(() => {
    if (!directoryRef.current || !gridRef?.current) return;
    const directory = directoryRef.current;
    const grid = gridRef.current;
    const list = grid.closest<HTMLElement>("[data-library-layout]")!;
    const links = Array.from(directory.querySelectorAll("a"));
    const header = document.querySelector("header");
    let frame = 0;
    let metrics: ReturnType<typeof measure> | undefined;
    let lastTop = directory.scrollTop;
    let lastPage = window.scrollY;
    let first = 0;
    let end = 0;
    let tabStop: HTMLAnchorElement | undefined;

    function measure() {
      // The gallery is being rearranged. Its grid columns, page height, and
      // directory position all change together, so syncing the two scroll
      // surfaces now would fight the transition and pull the page with it.
      if (list.querySelector("[data-moving]")) return;
      if (!directory.clientHeight) return;
      const cards = grid.children;
      const card = cards[0].getBoundingClientRect();
      const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
      const pitch = cards.length > columns
        ? cards[columns].getBoundingClientRect().top - card.top
        : card.height;
      const gridTop = grid.getBoundingClientRect().top + window.scrollY;
      const inset = header?.getBoundingClientRect().bottom ?? 0;
      const start = gridTop - parseFloat(getComputedStyle(list).scrollMarginTop);
      const finish = gridTop + grid.offsetHeight - window.innerHeight;
      const capacity = directory.clientHeight;
      const limit = directory.scrollHeight - capacity;
      const line = links[0].offsetHeight;
      const padding = links[0].offsetTop;
      // A short list can overflow by padding alone. Let the page take
      // wheel input directly in that case.
      directory.toggleAttribute("data-fits", limit <= padding * 2);
      const stride = line * columns;
      const center = (window.innerHeight + inset) / 2;
      const atRow = (top: number) =>
        gridTop + ((top + capacity / 2 - padding) / stride - 0.5) * pitch + card.height / 2 - center;
      // Interpolate the first and last half-panel to the actual grid edges.
      const edge = Math.min(limit / 2, capacity / 2);
      function pageAt(top: number) {
        if (top < edge) return start + (atRow(edge) - start) * top / edge;
        if (top > limit - edge) return finish + (atRow(limit - edge) - finish) * (limit - top) / edge;
        return atRow(top);
      }
      return {
        columns, gridTop, inset, pitch, start, finish, height: card.height,
        line, padding, capacity, limit, pageAt, stride,
      };
    }

    function update() {
      frame = 0;
      if (!metrics) return;
      const { columns, gridTop, inset, pitch, start, finish, height, line, padding, capacity, limit } = metrics;
      const top = directory.scrollTop;
      // Compare actual positions, not timers. A write on either side emits a
      // second scroll event, which must not take control from the user.
      const fromDirectory = top !== lastTop;
      if (fromDirectory && limit > padding * 2 && finish > start) {
        // Preserve the direction when switching sides mid-row. If only a
        // few names overflow, never turn a few pixels into a whole page.
        const delta = top - lastTop;
        const bound = 2 * pitch * delta / metrics.stride;
        const move = metrics.pageAt(top) - window.scrollY;
        const target = window.scrollY + (delta > 0 ? clamp(move, bound) : -clamp(-move, -bound));
        window.scrollTo({ top: Math.min(finish, Math.max(start, target)), behavior: "instant" });
      }

      const y = window.scrollY;
      const low = clamp((Math.floor((y + inset - gridTop - height) / pitch) + 1) * columns, links.length);
      const high = clamp(Math.ceil((y + window.innerHeight - gridTop) / pitch) * columns, links.length);
      if (low !== first || high !== end) {
        for (let i = first; i < end; i++) {
          if (i < low || i >= high) links[i].removeAttribute("data-visible");
        }
        for (let i = low; i < high; i++) links[i].setAttribute("data-visible", "");
        first = low;
        end = high;
      }
      if (!fromDirectory && y !== lastPage && limit > padding * 2) {
        const offset = directoryOffset(first, end, capacity, line, padding);
        directory.scrollTop = y <= start + 1 ? 0 : y >= finish - 1 ? limit : clamp(offset, limit);
      }
      if (limit <= padding * 2) directory.scrollTop = limit / 2;
      lastTop = directory.scrollTop;
      lastPage = y;
      const index = Math.floor((lastTop + capacity / 2 - padding) / line);
      const current = links[clamp(index, links.length - 1)];
      if (current !== tabStop) {
        if (tabStop) tabStop.tabIndex = -1;
        current.tabIndex = 0;
        tabStop = current;
      }
    }
    function refresh() {
      cancelAnimationFrame(frame);
      metrics = measure();
      lastTop = directory.scrollTop;
      lastPage = NaN;
      update();
    }
    function schedule() {
      if (metrics && !frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(directory);
    observer.observe(grid);
    if (header) observer.observe(header);
    const layoutObserver = new MutationObserver(() => {
      if (list.querySelector("[data-moving]")) return;
      refresh();
    });
    layoutObserver.observe(list, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-moving"],
    });
    refresh();
    window.addEventListener("resize", refresh);
    window.addEventListener("scroll", schedule, { passive: true });
    directory.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      layoutObserver.disconnect();
      window.removeEventListener("resize", refresh);
      window.removeEventListener("scroll", schedule);
      directory.removeEventListener("scroll", schedule);
      tabStop?.setAttribute("tabindex", "-1");
      for (let i = first; i < end; i++) links[i].removeAttribute("data-visible");
    };
  }, [directoryRef, gridRef, order]);
}
