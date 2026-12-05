// Capture the real BlindZone web demo (local dev server) as 1920x1080 clips + stills -> public/live/.
// Read-only: a local demo with no data. Usage: node scripts/capture-web.mjs  (web dev server on :5178)
import fs from "fs";
import puppeteer from "puppeteer";

const BASE = process.env.APP_URL ?? "http://localhost:5178";
const OUT = "public/live";
fs.mkdirSync(OUT, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const b = await puppeteer.launch({
  executablePath: process.env.CHROME ?? undefined,
  headless: true,
  args: ["--no-sandbox", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
p.on("console", (m) => m.type() === "error" && console.log("page error:", m.text()));
await p.goto(BASE, { waitUntil: "networkidle2", timeout: 60000 });
await wait(2500);
console.log("webgl:", await p.evaluate(() => {
  const gl = document.createElement("canvas").getContext("webgl2");
  const ext = gl?.getExtension("WEBGL_debug_renderer_info");
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
}));

async function rec(name, secs, during) {
  const r = await p.screencast({ path: `${OUT}/${name}.webm` });
  const t0 = Date.now();
  await (during?.() ?? Promise.resolve());
  const left = secs * 1000 - (Date.now() - t0);
  if (left > 0) await wait(left);
  await r.stop();
  await p.screenshot({ path: `${OUT}/${name}.png` });
  console.log("recorded", name);
}

// Drag across the canvas centre to orbit / look.
async function drag(dx, dy, ms) {
  const x = 960, y = 420, steps = Math.round(ms / 33);
  await p.mouse.move(x, y);
  await p.mouse.down();
  for (let i = 1; i <= steps; i++) { await p.mouse.move(x + (dx * i) / steps, y + (dy * i) / steps); await wait(33); }
  await p.mouse.up();
}

// A. Landing hero (auto-rotating model)
await rec("web-hero", 9);

// B. Chapter 1: blind area, slow orbit
await p.click("[data-start]");
await wait(2200);
await rec("web-ch1", 10, async () => { await wait(800); await drag(-420, 0, 7000); });

// C. Chapter 2: walk in. Hold on the label, then step sideways out of the strip.
await p.click('[data-ch="1"]');
await wait(1500);
await rec("web-ch2", 10, async () => {
  await wait(4500);
  await p.keyboard.down("d"); await wait(1600); await p.keyboard.up("d");
  await wait(1200);
  await p.keyboard.down("a"); await wait(1600); await p.keyboard.up("a");
});

// D. Chapter 3: driver's eyes, gentle look around
await p.click('[data-ch="2"]');
await wait(1500);
await rec("web-ch3", 9, async () => { await wait(1500); await drag(160, 30, 3000); await wait(500); await drag(-160, -30, 3000); });

// E. Chapter 4: load on, then toggle it off and on again
await p.click('[data-ch="3"]');
await wait(2500);
await rec("web-ch4", 10, async () => {
  await wait(3500);
  await p.click("#loadToggle"); await wait(2800);
  await p.click("#loadToggle");
});

await b.close();
