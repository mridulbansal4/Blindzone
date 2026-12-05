// Timed transcript of the film: npx tsx scripts/transcript.ts > transcript.md
import lines from "../src/vo-lines.json";
import { TIMELINE, TOTAL_FRAMES } from "../src/timeline";
const m = Object.fromEntries(lines.map((l) => [l.id, l.spoken]));
const fmt = (f: number) => { const s = f / 30; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`; };
console.log(`# Timed transcript (${fmt(TOTAL_FRAMES)})\n\n| Scene | Starts | Narration |\n|---|---|---|`);
for (const s of TIMELINE) console.log(`| ${s.id} | ${fmt(s.start)} | ${m[s.id] ?? ""} |`);
