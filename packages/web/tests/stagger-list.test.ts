import assert from "node:assert/strict";
import test from "node:test";
import {
  createStaggerEntrance,
  staggerStyle,
  updateStaggerEntrance,
} from "../components/effects/StaggerList";
import { STAGGER_LIST } from "../content/effects/stagger-list/constants";

const ids = (count: number, prefix = "row") =>
  Array.from({ length: count }, (_, index) => `${prefix}-${index}`);

const delayOf = (order: number | undefined, stagger = 30) =>
  order === undefined
    ? undefined
    : (staggerStyle(order, stagger, 8).animationDelay as string);

test("stagger list initial entrance follows row index and caps at eight", () => {
  const initial = createStaggerEntrance(ids(20), true);
  assert.equal(delayOf(initial.orders.get("row-0")), "0ms");
  assert.equal(delayOf(initial.orders.get("row-7")), "210ms");
  assert.equal(delayOf(initial.orders.get("row-8")), "240ms");
  assert.equal(delayOf(initial.orders.get("row-19")), "240ms");
  assert.equal(initial.orders.size, 20);
});

test("added rows start from zero in added order without touching old rows", () => {
  const base = ids(6);
  const afterFirstRun = { knownIds: base, orders: new Map<string, number>() };
  const added = [...base, "added-a", "added-b"];
  const next = updateStaggerEntrance(
    afterFirstRun,
    added,
    true,
    STAGGER_LIST.defaults.animateAdded,
  );
  assert.equal(next.orders.get("added-a"), 0);
  assert.equal(next.orders.get("added-b"), 1);
  assert.equal(delayOf(next.orders.get("added-a")), "0ms");
  assert.equal(delayOf(next.orders.get("added-b")), "30ms");
  for (const id of base) {
    assert.equal(next.orders.has(id), false);
  }
});

test("reordering or editing rows never schedules existing ids again", () => {
  const base = ids(6);
  const settled = { knownIds: [...base], orders: new Map<string, number>() };
  const reordered = [...base].reverse();
  const afterReorder = updateStaggerEntrance(settled, reordered, true, true);
  assert.equal(afterReorder.orders.size, 0);
  assert.deepEqual(afterReorder.knownIds, reordered);

  const afterCopyEdit = updateStaggerEntrance(afterReorder, reordered, true, true);
  assert.equal(afterCopyEdit.orders.size, 0);
});

test("removing rows mid-flight drops them and capping stays at eight", () => {
  const firstBatch = [...ids(6), "added-a", "added-b"];
  const started = updateStaggerEntrance(
    { knownIds: ids(6), orders: new Map() },
    firstBatch,
    true,
    true,
  );
  assert.equal(started.orders.size, 2);

  const withoutLast = firstBatch.filter((id) => id !== "added-b");
  const afterRemoval = updateStaggerEntrance(started, withoutLast, true, true);
  assert.equal(afterRemoval.orders.has("added-b"), false);
  assert.equal(afterRemoval.orders.get("added-a"), 0);

  const twenty = createStaggerEntrance(ids(20), true);
  assert.equal(
    delayOf(
      updateStaggerEntrance(
        { knownIds: ids(18), orders: new Map() },
        ids(20),
        true,
        true,
      ).orders.get("row-19"),
    ),
    "30ms",
  );
  assert.equal(delayOf(twenty.orders.get("row-19")), "240ms");
});

test("animateAdded off and animate off leave additions in their final state", () => {
  const base = ids(6);
  const withDisabled = updateStaggerEntrance(
    { knownIds: base, orders: new Map() },
    [...base, "added-a", "added-b"],
    true,
    false,
  );
  assert.equal(withDisabled.orders.size, 0);

  const withAnimationOff = updateStaggerEntrance(
    { knownIds: base, orders: new Map() },
    [...base, "added-a"],
    false,
    true,
  );
  assert.equal(withAnimationOff.orders.size, 0);
  assert.equal(createStaggerEntrance(base, false).orders.size, 0);
});

test("disabling animation discards pending rows before the next list update", () => {
  const started = createStaggerEntrance(ids(6), true);
  const hidden = updateStaggerEntrance(started, ids(8), false, true);
  assert.equal(hidden.orders.size, 0);
  const resumed = updateStaggerEntrance(hidden, ids(10), true, true);
  assert.deepEqual([...resumed.orders], [["row-8", 0], ["row-9", 1]]);
});
