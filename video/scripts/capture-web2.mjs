// Record the real BlindZone web demo being USED: a visible cursor, click ripples and a key-press HUD are drawn
// in-page (pointer-events: none) from the real input events puppeteer sends. Event times (seconds from each clip's
// start) go to src/web-events.json so the edit can land clicks, the chime and numbers on the on-screen moment.
// Usage: CHROME=<chrome.exe> node scripts/capture-web2.mjs   (web dev server on :5178)
import fs from "fs";
import puppeteer from "puppeteer";

const BASE = process.env.APP_URL ?? "http://localhost:5178";
const OUT = "public/live";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const events = fs.existsSync("src/web-events.json") ? JSON.parse(fs.readFileSync("src/web-events.json", "utf8")) : {};
const ONLY = process.env.ONLY; // e.g. ONLY=web-walk re-records one clip

const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? undefined, headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.goto(BASE, { waitUntil: "networkidle2", timeout: 60000 });
await wait(2000);

// In-page overlay: cursor, click ripple, key HUD. Drawn from real DOM input events.
await p.evaluate(() => {
  const css = document.createElement("style");
  css.textContent = `
  #__cur{position:fixed;left:0;top:0;width:34px;height:34px;z-index:99999;pointer-events:none;transform:translate(-4px,-3px);filter:drop-shadow(0 3px 6px rgba(0,0,0,.35));transition:width .12s,height .12s}
  #__cur.down svg{transform:scale(.88)}
  .__rip{position:fixed;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:3px solid #ff3b2f;z-index:99998;pointer-events:none;animation:__r .6s ease-out forwards}
  @keyframes __r{to{width:84px;height:84px;margin:-42px 0 0 -42px;opacity:0}}
  #__keys{position:fixed;right:40px;bottom:40px;display:flex;gap:10px;z-index:99999;pointer-events:none;font:800 30px 'Sofia Sans',Arial}
  #__keys span{min-width:58px;height:58px;padding:0 12px;border-radius:14px;background:rgba(20,20,19,.86);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px rgba(255,255,255,.25),0 8px 20px rgba(0,0,0,.3);text-transform:uppercase}
  #__keys span.on{background:#ff3b2f}`;
  document.head.appendChild(css);
  const cur = document.createElement("div");
  cur.id = "__cur";
  cur.innerHTML = `<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 2l15 10.5-6.6 1.3 3.9 7.4-3 1.5-3.8-7.5L4 20z" fill="#fff" stroke="#141413" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  document.body.appendChild(cur);
  const keys = document.createElement("div");
  keys.id = "__keys";
  document.body.appendChild(keys);
  const move = (e) => { cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px"; };
  addEventListener("pointermove", move, true);
  addEventListener("mousemove", move, true);
  addEventListener("pointerdown", (e) => {
    cur.classList.add("down");
    const r = document.createElement("div"); r.className = "__rip"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
    document.body.appendChild(r); setTimeout(() => r.remove(), 700);
  }, true);
  addEventListener("pointerup", () => cur.classList.remove("down"), true);
  const held = new Set();
  const draw = () => { keys.innerHTML = [...held].map((k) => `<span class="on">${k}</span>`).join(""); };
  addEventListener("keydown", (e) => { if (/^[wasd]$/i.test(e.key)) { held.add(e.key.toUpperCase()); draw(); } }, true);
  addEventListener("keyup", (e) => { held.delete(e.key.toUpperCase()); draw(); }, true);
});

let mx = 1500, my = 760;
await p.mouse.move(mx, my);
// Eased glide; each step is a real mouse move.
async function glide(x, y, ms = 700) {
  const n = Math.max(8, Math.round(ms / 28)), x0 = mx, y0 = my;
  for (let i = 1; i <= n; i++) {
    const t = i / n, k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    await p.mouse.move(x0 + (x - x0) * k, y0 + (y - y0) * k);
    await wait(ms / n);
  }
  mx = x; my = y;
}
async function dragBy(dx, dy, ms) {
  await p.mouse.down();
  await glide(mx + dx, my + dy, ms);
  await p.mouse.up();
}
const centre = async (sel) => p.$eval(sel, (el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });

async function rec(name, body) {
  if (ONLY && ONLY !== name) return;
  const ev = [];
  const r = await p.screencast({ path: `${OUT}/${name}.webm` });
  const t0 = Date.now();
  const mark = (type) => { ev.push({ type, t: +((Date.now() - t0) / 1000).toFixed(2) }); };
  await body(mark);
  await r.stop();
  events[name] = ev;
  console.log(name, JSON.stringify(ev));
}
const toastVisible = () => p.$eval("#toast", (el) => !el.hidden);

// 1. Landing → click "Try the demo" → the 3D demo opens.
await rec("web-land", async (mark) => {
  await wait(1200);
  const [bx, by] = await centre(".hero__actions [data-start]");
  await glide(bx, by, 1300);
  await wait(250);
  mark("click");
  await p.mouse.click(bx, by);
  await wait(4200);
});

// 2. Chapter 1: orbit by dragging.
await rec("web-orbit", async (mark) => {
  await glide(1150, 430, 700);
  await wait(300);
  mark("drag");
  await dragBy(-520, 40, 5200);
  await wait(1400);
});

// 3. Chapter 2: stand on the marked spot (3.2 m), step out (the warning goes), step back the same distance (it returns).
if (ONLY) { await p.click("[data-start]"); await wait(2000); }
const [c2x, c2y] = await centre('[data-ch="1"]');
await glide(c2x, c2y, 500);
await p.mouse.click(c2x, c2y);
await glide(1700, 300, 400); // park the cursor out of the way
await wait(900);
await rec("web-walk", async (mark) => {
  await wait(1200);
  mark("out");
  await p.keyboard.down("d"); await wait(1400); await p.keyboard.up("d");
  await wait(700);
  mark("in");
  await p.keyboard.down("a"); await wait(1400); await p.keyboard.up("a");
  await wait(4500);
});

// 4. Chapter 3: click Driver's eyes, look around, drag the eye-height slider.
await rec("web-driver", async (mark) => {
  const [x, y] = await centre('[data-ch="2"]');
  await glide(x, y, 800);
  mark("click");
  await p.mouse.click(x, y);
  await wait(1300);
  await glide(1150, 380, 500);
  mark("drag");
  await dragBy(240, 40, 2200);
  await dragBy(-240, -40, 2000);
  const [sx, sy] = await centre("#eye");
  const sw = await p.$eval("#eye", (el) => el.getBoundingClientRect().width);
  await glide(sx, sy, 700);
  mark("slider");
  await p.mouse.down();
  await glide(sx + sw * 0.38, sy, 1600);
  await glide(sx - sw * 0.1, sy, 1400);
  await p.mouse.up();
  await wait(900);
});

// 5. Chapter 4: load on → click it off → click it back on (the red wedge opens).
await rec("web-load", async (mark) => {
  const [x, y] = await centre('[data-ch="3"]');
  await glide(x, y, 700);
  mark("chapter");
  await p.mouse.click(x, y);
  await wait(2600);
  const [tx, ty] = await centre("#loadToggle");
  await glide(tx, ty, 900);
  mark("off");
  await p.mouse.click(tx, ty);
  await wait(2200);
  mark("on");
  await p.mouse.click(tx, ty);
  await wait(3200);
});

fs.writeFileSync("src/web-events.json", JSON.stringify(events, null, 1));
await b.close();
