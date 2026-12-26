#!/usr/bin/env node
/**
 * Records the looping demo shown on the homepage hero.
 *
 * What it does
 *   1. Opens the real, interactive hero workbench at `/?hero-record=1`
 *      (the public homepage itself only renders the recorded <video>).
 *   2. Drives the preview with a real mouse: hover/leave the magnetic
 *      button, drag "Max pull" and "Stiffness", show the stronger magnet,
 *      then drag both sliders back to their initial values.
 *   3. Captures the workbench with the Chrome DevTools screencast protocol,
 *      crops it to the card interior, and encodes a 1278x436 60fps H.264 MP4
 *      plus a WebP poster for every theme x locale combination.
 *
 * Usage
 *   npm run dev:web -- -p 3100          # in another terminal
 *   npm run record:hero-demo            # all four variants
 *   npm run record:hero-demo -- dark-en # just one variant
 *
 * Requirements
 *   - Node 22+ (uses the built-in fetch)
 *   - A Chromium browser: CHROME_PATH, or Edge/Chrome in a standard location
 *   - ffmpeg: FFMPEG_PATH, `ffmpeg` on PATH, or Python imageio-ffmpeg
 *     (`python -m pip install imageio-ffmpeg`)
 *
 * Environment
 *   DEMO_BASE   base URL of the running web app (default http://127.0.0.1:3100)
 *   CHROME_PATH browser executable override
 *   FFMPEG_PATH ffmpeg executable override
 *   Flags       --keep-frames keeps the raw JPEG frames under output/hero-demo
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(WEB_ROOT, "..", "..");

const BASE_URL = process.env.DEMO_BASE ?? "http://127.0.0.1:3100";
const VIEWPORT = { width: 1440, height: 1000, deviceScaleFactor: 1 };
const VIDEO_WIDTH = 1278;
const VIDEO_HEIGHT = 434;
const FPS = 60;
const FRAME_MS = 1000 / FPS;
const THUMB_WIDTH = 14;
const ALL_VARIANTS = ["light-zh", "light-en", "dark-zh", "dark-en"];
const RAW_DIR = path.join(REPO_ROOT, "output", "hero-demo");
const OUT_DIR = path.join(WEB_ROOT, "public", "demos");
const KEEP_FRAMES = process.argv.includes("--keep-frames");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const startedAt = Date.now();
const log = (...args) =>
  console.log(`[hero-demo ${((Date.now() - startedAt) / 1000).toFixed(1)}s]`, ...args);

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function parseVariant(name) {
  const [theme, locale, ...rest] = name.split("-");
  if (
    rest.length > 0 ||
    !["light", "dark"].includes(theme) ||
    !["zh", "en"].includes(locale)
  ) {
    throw new Error(
      `Unknown variant "${name}". Expected one of: ${ALL_VARIANTS.join(", ")}`,
    );
  }
  return { name, theme, locale };
}

/* -------------------------------------------------------------------------- */
/* Geometry helpers (work in CSS pixels; the CDP mouse uses CSS pixels too)  */
/* -------------------------------------------------------------------------- */

function thumbX(input, value) {
  const min = Number(input.min);
  const max = Number(input.max);
  const fraction = (Number(value) - min) / (max - min);
  return input.rect.x + THUMB_WIDTH / 2 + fraction * (input.rect.width - THUMB_WIDTH);
}

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const coord = (a0, a1, a2, a3) =>
    0.5 *
    (2 * a1 +
      (-a0 + a2) * t +
      (2 * a0 - 5 * a1 + 4 * a2 - a3) * t2 +
      (-a0 + 3 * a1 - 3 * a2 + a3) * t3);
  return {
    x: coord(p0.x, p1.x, p2.x, p3.x),
    y: coord(p0.y, p1.y, p2.y, p3.y),
  };
}

/** Turn a handful of waypoints into a smooth arc-length parameterised path. */
function makePathSampler(points) {
  let dense;
  if (points.length <= 2) {
    dense = points;
  } else {
    dense = [];
    const steps = 28;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        dense.push(catmullRom(p0, p1, p2, p3, s / steps));
      }
    }
    dense.push(points[points.length - 1]);
  }
  const lengths = [0];
  for (let i = 1; i < dense.length; i++) {
    lengths.push(
      lengths[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y),
    );
  }
  const total = lengths[lengths.length - 1] || 1;
  return (u) => {
    const targetDistance = Math.max(0, Math.min(1, u)) * total;
    let lo = 0;
    let hi = lengths.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (lengths[mid] <= targetDistance) lo = mid;
      else hi = mid;
    }
    const span = lengths[hi] - lengths[lo] || 1;
    const k = (targetDistance - lengths[lo]) / span;
    return {
      x: dense[lo].x + (dense[hi].x - dense[lo].x) * k,
      y: dense[lo].y + (dense[hi].y - dense[lo].y) * k,
    };
  };
}

/** Moves the real (headless) mouse at ~60Hz so the component sees trusted input. */
class CursorDirector {
  constructor(page, x, y) {
    this.page = page;
    this.x = x;
    this.y = y;
  }

  async moveAlong(points, duration, easing = easeInOutCubic) {
    const sample = makePathSampler([{ x: this.x, y: this.y }, ...points]);
    const start = performance.now();
    let frame = 0;
    for (;;) {
      const now = performance.now();
      const raw = Math.min(1, (now - start) / duration);
      const position = sample(easing(raw));
      await this.page.mouse.move(position.x, position.y);
      this.x = position.x;
      this.y = position.y;
      if (raw >= 1) break;
      frame += 1;
      const wait = start + frame * FRAME_MS - performance.now();
      if (wait > 0.5) await sleep(wait);
    }
  }

  async moveTo(x, y, duration, easing = easeInOutCubic) {
    return this.moveAlong([{ x, y }], duration, easing);
  }

  async hold(ms) {
    await sleep(ms);
  }

  async down() {
    await this.page.mouse.down();
  }

  async up() {
    await this.page.mouse.up();
  }
}

/* -------------------------------------------------------------------------- */
/* In-page setup (serialised by page.evaluate, so fully self-contained)      */
/* -------------------------------------------------------------------------- */

async function installRecorderUi(theme, locale) {
  const root = document.querySelector("[data-hero-workbench]");
  if (!root) throw new Error("Hero workbench is not mounted");

  // Hide the Next.js dev-tools badge and any build/error overlays.
  const style = document.createElement("style");
  style.id = "hero-demo-recorder-style";
  style.textContent = [
    "nextjs-portal, [data-nextjs-toast], [data-nextjs-dialog], next-route-announcer, #__next-build-watcher { display: none !important; }",
    "html { scroll-behavior: auto !important; }",
  ].join("\n");
  document.head.appendChild(style);

  // A drawn cursor that follows the trusted pointer events of the headless
  // browser. Screen capture does not include the OS cursor, so we paint one.
  const cursor = document.createElement("div");
  cursor.id = "hero-demo-cursor";
  cursor.setAttribute("aria-hidden", "true");
  Object.assign(cursor.style, {
    position: "fixed",
    left: "0",
    top: "0",
    width: "28px",
    height: "32px",
    zIndex: "2147483647",
    pointerEvents: "none",
    opacity: "0",
    transform: "translate3d(-120px, -120px, 0)",
    transformOrigin: "4.5px 3.2px",
    transition: "opacity 70ms linear",
    willChange: "transform, opacity",
    filter: "drop-shadow(0 2px 2.5px rgba(0, 0, 0, 0.34))",
  });
  cursor.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="32" viewBox="0 0 28 32" aria-hidden="true"><path d="M4.5 3.2 L4.5 24.2 L10.4 18.9 L14.2 27.2 L17.8 25.6 L14.1 17.5 L22.1 17.5 Z" fill="#ffffff" stroke="#111827" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  document.documentElement.appendChild(cursor);

  let pointerX = -120;
  let pointerY = -120;
  let pressed = false;
  const paint = () => {
    cursor.style.transform =
      "translate3d(" + (pointerX - 4.5) + "px, " + (pointerY - 3.2) + "px, 0) scale(" + (pressed ? 0.86 : 1) + ")";
  };
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    cursor.style.opacity = "1";
    paint();
  }, true);
  window.addEventListener("pointerdown", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    pressed = true;
    cursor.style.opacity = "1";
    paint();
  }, true);
  window.addEventListener("pointerup", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    pressed = false;
    paint();
  }, true);
  window.addEventListener("pointercancel", () => {
    pressed = false;
    paint();
  }, true);
  window.__heroRecordCursor = {
    hide() {
      cursor.style.transition = "none";
      cursor.style.opacity = "0";
      pointerX = -120;
      pointerY = -120;
      paint();
    },
  };

  // Center the workbench card in the 1440x1000 viewport.
  root.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  const rectOf = (element) => {
    const r = element.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  };
  const button = root.querySelector(".demoStage button");
  const inputs = [...root.querySelectorAll('input[type="range"]')].map((input) => ({
    value: Number(input.value),
    min: Number(input.min),
    max: Number(input.max),
    step: Number(input.step),
    rect: rectOf(input),
  }));
  if (!button || inputs.length < 2) {
    throw new Error("Hero workbench controls are missing");
  }
  return {
    card: rectOf(root),
    button: rectOf(button),
    inputs,
    theme: document.documentElement.dataset.theme,
    lang: document.documentElement.lang,
    scrollY: window.scrollY,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    initialText: root.innerText,
  };
}

async function readState(page) {
  return page.evaluate(() => {
    const root = document.querySelector("[data-hero-workbench]");
    if (!root) throw new Error("Hero workbench is not mounted");
    const button = root.querySelector(".demoStage button");
    const r = button.getBoundingClientRect();
    const inputs = [...root.querySelectorAll('input[type="range"]')];
    const active = document.activeElement;
    return {
      scrollY: window.scrollY,
      values: inputs.map((input) => Number(input.value)),
      fills: inputs.map((input) => input.style.getPropertyValue("--fill")),
      button: { x: r.x, y: r.y, width: r.width, height: r.height, transform: button.style.transform },
      active: active ? active.tagName : null,
      outline: active && active.tagName === "INPUT" ? getComputedStyle(active).outline : null,
      text: root.innerText,
      cursor: (() => {
        const c = document.querySelector("#hero-demo-cursor");
        if (!c) return null;
        return { opacity: getComputedStyle(c).opacity, transform: c.style.transform };
      })(),
    };
  });
}

/* -------------------------------------------------------------------------- */
/* Choreography                                                               */
/* -------------------------------------------------------------------------- */

async function performTimeline(page, variant, geometry) {
  const [pullInput, stiffnessInput] = geometry.inputs;
  const bx = geometry.button.x + geometry.button.width / 2;
  const by = geometry.button.y + geometry.button.height / 2;
  const cardBottom = geometry.card.y + geometry.card.height;
  const startX = bx + 150;
  const startY = Math.min(VIEWPORT.height - 2, cardBottom + 16);
  const cursor = new CursorDirector(page, startX, startY);

  const assertValues = async (expected, label) => {
    const state = await readState(page);
    expected.forEach((value, index) => {
      if (Math.abs(state.values[index] - value) > 0.001) {
        throw new Error(`${label}: input ${index} expected ${value}, got ${state.values[index]}`);
      }
    });
    return state;
  };

  const dragSlider = async (inputIndex, target, duration, label) => {
    const input = geometry.inputs[inputIndex];
    const y = input.rect.y + input.rect.height / 2;
    await cursor.hold(100);
    await cursor.down();
    await cursor.hold(60);
    await cursor.moveTo(thumbX(input, target), y, duration);
    await cursor.hold(160);
    await cursor.up();
    await cursor.hold(140);
    const expected = inputIndex === 0 ? [target, 260] : [28, target];
    const state = await assertValues(expected, label);
    const expectedPrompt = inputIndex === 0 ? `${target}px` : `${target}`;
    if (!state.text.includes(expectedPrompt)) {
      throw new Error(`${label}: prompt preview does not show "${expectedPrompt}"`);
    }
    return state;
  };

  // 0. Resting poster state.
  await cursor.hold(400);

  // 1. Enter from below the card and approach the magnetic field.
  await cursor.moveTo(bx + 150, by + 44, 450);

  // 2. Soft default magnet (pull 12, stiffness 260): wander around the button.
  await cursor.moveAlong([
    { x: bx + 64, y: by + 24 },
    { x: bx + 62, y: by - 22 },
    { x: bx + 12, y: by - 36 },
    { x: bx - 36, y: by - 22 },
    { x: bx - 8, y: by + 12 },
    { x: bx + 18, y: by + 6 },
  ], 1250);
  await cursor.hold(180);
  await cursor.moveAlong([
    { x: bx + 18, y: by + 52 },
    { x: bx + 10, y: by + 136 },
  ], 360);
  await cursor.hold(550);

  // 3. Drag "Max pull" from 12 to 28.
  const pullY = pullInput.rect.y + pullInput.rect.height / 2;
  await cursor.moveTo(thumbX(pullInput, 12), pullY, 380);
  await dragSlider(0, 28, 650, `${variant.name} pull 12->28`);

  // 4. Drag "Stiffness" from 260 to 520.
  const stiffnessY = stiffnessInput.rect.y + stiffnessInput.rect.height / 2;
  await cursor.moveTo(thumbX(stiffnessInput, 260), stiffnessY, 300);
  await dragSlider(1, 520, 650, `${variant.name} stiffness 260->520`);

  // 5. Return to the button: stronger magnet with the snappier spring.
  await cursor.moveTo(bx + 18, by - 14, 500);
  await cursor.hold(240);
  await cursor.moveAlong([
    { x: bx + 32, y: by + 2 },
    { x: bx + 22, y: by + 26 },
    { x: bx - 12, y: by + 22 },
    { x: bx - 30, y: by - 4 },
    { x: bx - 18, y: by - 22 },
    { x: bx + 14, y: by - 18 },
  ], 1100);
  await cursor.hold(180);
  await cursor.moveAlong([
    { x: bx + 12, y: by + 48 },
    { x: bx, y: by + 136 },
  ], 350);
  await cursor.hold(550);

  // 6. Put both sliders back so the loop starts and ends on the same frame.
  await cursor.moveTo(thumbX(stiffnessInput, 520), stiffnessY, 380);
  await dragSlider(1, 260, 600, `${variant.name} stiffness 520->260`);
  await cursor.moveTo(thumbX(pullInput, 28), pullY, 300);
  await dragSlider(0, 12, 600, `${variant.name} pull 28->12`);

  // 7. Leave the card, clear focus, hide the drawn cursor, let springs settle.
  await cursor.moveTo(bx + 20, Math.min(VIEWPORT.height - 3, cardBottom + 14), 320);
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.__heroRecordCursor?.hide();
  });
  await cursor.hold(950);
  const finalState = await readState(page);
  assertValues([12, 260], `${variant.name} final`);
  return { finalState, start: { x: startX, y: startY }, center: { x: bx, y: by } };
}

/* -------------------------------------------------------------------------- */
/* Recording + encoding                                                        */
/* -------------------------------------------------------------------------- */

function resolveBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(
      "No Chromium browser found. Set CHROME_PATH to a Chrome or Edge executable.",
    );
  }
  return found;
}

function resolveFfmpeg() {
  const direct = [process.env.FFMPEG_PATH, "ffmpeg"].filter(Boolean);
  for (const candidate of direct) {
    const probe = spawnSync(candidate, ["-version"], { encoding: "utf8" });
    if (!probe.error && probe.status === 0) return candidate;
  }
  const pythons = [process.env.PYTHON, "python", "python3", "py"].filter(Boolean);
  for (const python of pythons) {
    const args =
      python === "py"
        ? ["-3", "-c", "import imageio_ffmpeg,sys; sys.stdout.write(imageio_ffmpeg.get_ffmpeg_exe())"]
        : ["-c", "import imageio_ffmpeg,sys; sys.stdout.write(imageio_ffmpeg.get_ffmpeg_exe())"];
    const probe = spawnSync(python, args, { encoding: "utf8" });
    if (!probe.error && probe.status === 0) {
      const exe = probe.stdout.trim();
      if (exe && fs.existsSync(exe)) return exe;
    }
  }
  throw new Error(
    "ffmpeg not found. Install ffmpeg and set FFMPEG_PATH, or run `python -m pip install imageio-ffmpeg`.",
  );
}

function fitCrop(geometry) {
  // The headless screencast captures at CSS viewport resolution (1440x1000),
  // even when the page viewport is configured with deviceScaleFactor 2.
  // Crop in those frame pixels, one CSS pixel inside the card border, so the
  // <video> supplies its own rounded corners via .workbenchCard overflow.
  const x = Math.round(geometry.card.x + 1);
  const y = Math.round(geometry.card.y + 1);
  let width = Math.round(geometry.card.width - 2);
  let height = Math.round(geometry.card.height - 2);
  width -= width % 2;
  height -= height % 2;
  return { x, y, width, height };
}

function encodeVariant(ffmpeg, variantName, framesDir, frames, crop, stopMono) {
  const frameCount = frames.length;
  if (frameCount < 30) throw new Error(`Only ${frameCount} frames captured for ${variantName}`);
  const firstTs = frames[0].ts;
  const monotonic = frames.every((frame, index) => index === 0 || frame.ts >= frames[index - 1].ts - 1e-6);
  const metadataValid =
    monotonic && typeof firstTs === "number" && frames[frameCount - 1].ts - firstTs > 1;
  const totalCaptured = frames[frameCount - 1].ts - firstTs;

  const lines = ["ffconcat version 1.0"];
  const durations = [];
  for (let i = 0; i < frameCount; i++) {
    const frame = frames[i];
    let duration;
    if (i === frameCount - 1) {
      // The final frames are static; keep the frame on screen until stop time.
      duration = Math.max(1 / FPS, (stopMono - frame.arrivedAt) / 1000);
    } else if (metadataValid) {
      duration = frames[i + 1].ts - frame.ts;
    } else {
      duration = (frames[i + 1].arrivedAt - frame.arrivedAt) / 1000;
    }
    if (!Number.isFinite(duration) || duration <= 0) duration = 1 / FPS;
    durations.push(duration);
    lines.push(`file '${path.basename(frame.file)}'`);
    lines.push(`duration ${duration.toFixed(6)}`);
  }
  // concat demuxer ignores the duration of the final entry unless it is
  // followed by another file entry; repeat the last frame.
  lines.push(`file '${path.basename(frames[frameCount - 1].file)}'`);
  const concatFile = path.join(framesDir, "concat.txt");
  fs.writeFileSync(concatFile, lines.join("\n") + "\n", "utf8");

  const outPath = path.join(OUT_DIR, `hero-demo-${variantName}.mp4`);
  const posterPath = path.join(OUT_DIR, `hero-demo-${variantName}-poster.webp`);
  const filter = [
    `fps=${FPS}`,
    `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}`,
    `scale=${VIDEO_WIDTH}:${VIDEO_HEIGHT}:flags=lanczos`,
    "setsar=1",
    "format=yuv420p",
  ].join(",");
  log(`${variantName}: encoding ${frameCount} frames (${totalCaptured.toFixed(2)}s captured) -> ${path.relative(REPO_ROOT, outPath)}`);
  const encoded = spawnSync(
    ffmpeg,
    [
      "-hide_banner", "-loglevel", "error", "-y",
      "-f", "concat", "-safe", "0", "-i", concatFile,
      "-vf", filter,
      "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-tune", "animation",
      "-pix_fmt", "yuv420p", "-r", String(FPS), "-an", "-movflags", "+faststart",
      outPath,
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (encoded.error || encoded.status !== 0) {
    throw new Error(`ffmpeg encode failed: ${encoded.error?.message ?? encoded.stderr?.slice(-2000)}`);
  }
  const poster = spawnSync(
    ffmpeg,
    [
      "-hide_banner", "-loglevel", "error", "-y",
      "-i", outPath, "-frames:v", "1",
      "-c:v", "libwebp", "-quality", "88", "-compression_level", "6", "-update", "1",
      posterPath,
    ],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
  if (poster.error || poster.status !== 0) {
    throw new Error(`poster encode failed: ${poster.error?.message ?? poster.stderr?.slice(-2000)}`);
  }
  const probe = spawnSync(ffmpeg, ["-hide_banner", "-i", outPath], { encoding: "utf8" });
  const durationMatch = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(probe.stderr ?? "");
  const durationSeconds = durationMatch
    ? Number(durationMatch[1]) * 3600 + Number(durationMatch[2]) * 60 + Number(durationMatch[3])
    : null;
  return {
    outPath,
    posterPath,
    frameCount,
    durationSeconds,
    videoBytes: fs.statSync(outPath).size,
    posterBytes: fs.statSync(posterPath).size,
  };
}

async function recordVariant(browser, ffmpeg, variant) {
  const page = await browser.newPage();
  await page.bringToFront();
  await page.setViewport(VIEWPORT);
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  try {
    await page.evaluateOnNewDocument((theme, locale) => {
      try {
        window.localStorage.setItem("fc-theme", theme);
        window.localStorage.setItem("fc-locale", locale);
      } catch {
        // localStorage can be unavailable on opaque origins; the real page is fine.
      }
    }, variant.theme, variant.locale);
    const url = new URL("/", BASE_URL);
    url.searchParams.set("hero-record", "1");
    await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForSelector("[data-hero-workbench]", { timeout: 30000 });
    await page.waitForFunction(
      (theme, locale) =>
        document.documentElement.dataset.theme === theme &&
        document.documentElement.lang.toLowerCase().startsWith(locale === "zh" ? "zh" : "en"),
      { timeout: 8000 },
      variant.theme,
      variant.locale,
    );
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await sleep(500);
    const geometry = await page.evaluate(installRecorderUi, variant.theme, variant.locale);
    if (geometry.theme !== variant.theme) {
      throw new Error(`Theme mismatch: expected ${variant.theme}, got ${geometry.theme}`);
    }
    const crop = fitCrop(geometry);
    if (crop.x < 0 || crop.y < 0 || crop.x + crop.width > VIEWPORT.width || crop.y + crop.height > VIEWPORT.height) {
      throw new Error(`Crop out of frame: ${JSON.stringify(crop)}`);
    }
    log(`${variant.name}: workbench at y=${geometry.card.y.toFixed(1)}, crop=${crop.width}x${crop.height}+${crop.x}+${crop.y}`);

    const variantDir = path.join(RAW_DIR, variant.name);
    const framesDir = path.join(variantDir, "frames");
    fs.rmSync(variantDir, { recursive: true, force: true });
    fs.mkdirSync(framesDir, { recursive: true });
    fs.mkdirSync(OUT_DIR, { recursive: true });

    const baseline = await readState(page);
    const frames = [];
    const cdp = await page.createCDPSession();
    cdp.on("Page.screencastFrame", (event) => {
      const arrival = performance.now();
      if (stopRequested) return;
      const buffer = Buffer.from(event.data, "base64");
      const index = frames.length;
      const file = path.join(framesDir, `frame-${String(index).padStart(5, "0")}.jpg`);
      fs.writeFileSync(file, buffer);
      frames.push({ file, ts: event.metadata.timestamp, arrivedAt: arrival, bytes: buffer.length });
      cdp.send("Page.screencastFrameAck", { sessionId: event.sessionId }).catch(() => {});
    });
    let stopRequested = false;
    await sleep(280);
    await cdp.send("Page.startScreencast", {
      format: "jpeg",
      quality: 95,
      maxWidth: VIEWPORT.width * VIEWPORT.deviceScaleFactor,
      maxHeight: VIEWPORT.height * VIEWPORT.deviceScaleFactor,
      everyNthFrame: 1,
    });
    const waitStart = Date.now();
    while (frames.length === 0) {
      if (Date.now() - waitStart > 6000) throw new Error("Timed out waiting for the first screencast frame");
      await sleep(30);
    }
    log(`${variant.name}: recording…`);
    const timelineResult = await performTimeline(page, variant, geometry);
    await sleep(160);
    stopRequested = true;
    const stopMono = performance.now();
    await cdp.send("Page.stopScreencast").catch(() => {});
    await sleep(100);
    cdp.removeAllListeners("Page.screencastFrame");
    await cdp.detach().catch(() => {});
    if (frames.length < 30) throw new Error(`Only ${frames.length} frames captured`);
    if (pageErrors.length) log(`${variant.name}: page errors: ${pageErrors.join(" | ")}`);

    const { finalState } = timelineResult;
    log(`${variant.name}: final state`, JSON.stringify({
      values: finalState.values,
      active: finalState.active,
      outline: finalState.outline,
      button: finalState.button,
      baselineButton: baseline.button,
      cursor: finalState.cursor,
    }));
    const still = Math.hypot(
      finalState.button.x - baseline.button.x,
      finalState.button.y - baseline.button.y,
      finalState.button.width - baseline.button.width,
      finalState.button.height - baseline.button.height,
    );
    log(`${variant.name}: loop delta ${still.toFixed(3)}px, frames=${frames.length}, tsValid=${
      typeof frames[0].ts === "number"
    }`);
    if (still > 0.15) {
      log(`${variant.name}: WARNING button did not settle exactly on its initial rect (delta ${still.toFixed(3)}px)`);
    }
    const encoded = encodeVariant(ffmpeg, variant.name, framesDir, frames, crop, stopMono);
    log(`${variant.name}: done — ${encoded.durationSeconds?.toFixed(2) ?? "?"}s, ${(encoded.videoBytes / 1024).toFixed(0)} KB mp4, ${(encoded.posterBytes / 1024).toFixed(0)} KB poster`);
    if (!KEEP_FRAMES) fs.rmSync(variantDir, { recursive: true, force: true });
    return encoded;
  } finally {
    await page.close().catch(() => {});
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage: node scripts/record-hero-demo.mjs [light-zh|light-en|dark-zh|dark-en ...] [--keep-frames]");
    return;
  }
  const requested = args.filter((arg) => !arg.startsWith("-"));
  const variants = (requested.length ? requested : ALL_VARIANTS).map(parseVariant);
  fs.mkdirSync(RAW_DIR, { recursive: true });
  try {
    const response = await fetch(BASE_URL, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    throw new Error(`Cannot reach ${BASE_URL}. Start the web app first: npm run dev:web -- -p 3100 (${error.message})`);
  }
  const executablePath = resolveBrowser();
  const ffmpeg = resolveFfmpeg();
  log("browser:", executablePath);
  log("ffmpeg:", ffmpeg);
  const profileDir = path.join(RAW_DIR, `profile-${Date.now()}`);
  fs.mkdirSync(profileDir, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    userDataDir: profileDir,
    protocolTimeout: 120000,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      "--force-color-profile=srgb",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  log("browser version:", await browser.version());
  try {
    for (const variant of variants) {
      await recordVariant(browser, ffmpeg, variant);
    }
  } finally {
    await browser.close().catch(() => {});
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
  log("All done.");
}

main().catch((error) => {
  console.error("[hero-demo] failed:", error?.stack ?? error);
  process.exitCode = 1;
});
