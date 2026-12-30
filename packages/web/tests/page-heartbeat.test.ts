import assert from "node:assert/strict";
import test from "node:test";
import { resetPageTrackerState, startHeartbeatTracking, trackPageview } from "../lib/page-analytics";

test("heartbeats settle each route before navigation and count only visible time", (t) => {
  const beats: [string, number][] = [];
  const paths: string[] = [];
  let now = 0;
  let tick = () => {};
  const storage = () => {
    const items = new Map<string, string>();
    return {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
    };
  };
  const tab = Object.assign(new EventTarget(), {
    location: { search: "" }, innerWidth: 1024, localStorage: storage(), sessionStorage: storage(),
    setInterval(callback: () => void) { tick = callback; return 1; },
    clearInterval() { tick = () => {}; },
  });
  const doc = Object.assign(new EventTarget(), {
    referrer: "", visibilityState: "visible", documentElement: { lang: "en" },
  });
  for (const [key, value] of Object.entries({ window: tab, document: doc })) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  t.mock.method(performance, "now", () => now);
  t.mock.method(globalThis, "fetch", async (url: string, options: { body: string }) => {
    const event = JSON.parse(options.body);
    if (url.endsWith("heartbeat")) beats.push([event.path, event.deltaMs]);
    else paths.push(event.path);
  });
  resetPageTrackerState();
  trackPageview("/");
  const stop = startHeartbeatTracking();
  try {
    now = 10_000;
    trackPageview("/effects?demo=1");
    now = 15_000;
    tick();
    now = 23_000;
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    tab.dispatchEvent(new Event("pagehide"));
    now = 45_000;
    tick();
    assert.deepEqual(beats, [["/", 10_000], ["/effects", 5_000], ["/effects", 8_000]]);
    doc.visibilityState = "visible";
    doc.dispatchEvent(new Event("visibilitychange"));
    now = 47_000;
    trackPageview("/admin");
    now = 60_000;
    tick();
    assert.deepEqual(paths, ["/", "/effects"]);
    assert.deepEqual(beats.slice(3), [["/effects", 2_000]]);
  } finally {
    stop();
    resetPageTrackerState();
  }
});

test("resuming after a long hidden gap sends only post-resume visible time once across pageshow and visibilitychange", (t) => {
  const beats: [string, number][] = [];
  const paths: string[] = [];
  let now = 0;
  let tick = () => {};
  const storage = () => {
    const items = new Map<string, string>();
    return {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
    };
  };
  const tab = Object.assign(new EventTarget(), {
    location: { search: "" }, innerWidth: 1024, localStorage: storage(), sessionStorage: storage(),
    setInterval(callback: () => void) { tick = callback; return 1; },
    clearInterval() { tick = () => {}; },
  });
  const doc = Object.assign(new EventTarget(), {
    referrer: "", visibilityState: "visible", documentElement: { lang: "en" },
  });
  for (const [key, value] of Object.entries({ window: tab, document: doc })) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  t.mock.method(performance, "now", () => now);
  t.mock.method(globalThis, "fetch", async (url: string, options: { body: string }) => {
    const event = JSON.parse(options.body);
    if (url.endsWith("heartbeat")) beats.push([event.path, event.deltaMs]);
    else paths.push(event.path);
    return { ok: true, json: async () => ({ ok: true, recovered: url.endsWith("heartbeat") }) };
  });
  resetPageTrackerState();
  trackPageview("/effects/magnetic-button?demo=1");
  const stop = startHeartbeatTracking();
  const path = "/effects/magnetic-button";
  try {
    now = 5_000;
    tick();
    now = 6_000;
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    tab.dispatchEvent(new Event("pagehide"));
    now += 31 * 60_000;
    tick();
    assert.deepEqual(beats, [[path, 5_000], [path, 1_000]]);

    doc.visibilityState = "visible";
    tab.dispatchEvent(new Event("pageshow"));
    doc.dispatchEvent(new Event("visibilitychange"));
    now += 15_000;
    tick();
    assert.deepEqual(beats.slice(2), [[path, 15_000]]);

    now += 10_000;
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    tab.dispatchEvent(new Event("pagehide"));
    now += 31 * 60_000;
    tick();
    doc.visibilityState = "visible";
    doc.dispatchEvent(new Event("visibilitychange"));
    tab.dispatchEvent(new Event("pageshow"));
    now += 15_000;
    tick();
    assert.deepEqual(beats.slice(3), [[path, 10_000], [path, 15_000]]);
    assert.deepEqual(paths, [path]);
  } finally {
    stop();
    resetPageTrackerState();
  }
});
