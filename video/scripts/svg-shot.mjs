// Render an HTML/SVG file to PNG with headless Chrome: node scripts/svg-shot.mjs in.html out.png width height [scale]
import puppeteer from "puppeteer";
import path from "path";
import { pathToFileURL } from "url";

const [inp, out, w, h, s = "1"] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? undefined, headless: true });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: +s });
await p.goto(pathToFileURL(path.resolve(inp)).href, { waitUntil: "networkidle0" });
await p.screenshot({ path: out, omitBackground: true });
await b.close();
