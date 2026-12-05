// Accurate closed captions (SRT) from the script, timed by the measured voiceover.
// Display text = the line's "expect" spelling when present (numerals, OSHA, MCP), else the spoken text with
// acronym fixes. Each line is split into ≤ 42-character cues; cue times follow the character position inside the
// clip, snapped to Whisper word starts (src/words.json) when one is close.
// Usage: npx tsx scripts/captions.ts > out/BlindZone-demo.en.srt
import lines from "../src/vo-lines.json";
import words from "../src/words.json";
import voiceover from "../src/voiceover.json";
import { TIMELINE } from "../src/timeline";

const FIX: [RegExp, string][] = [[/O\.S\.H\.A\./g, "OSHA"], [/M\.C\.P\./g, "MCP"], [/\bmetres\b/g, "metres"]];
const text = (id: string) => {
  const l = (lines as { id: string; spoken: string; expect?: string }[]).find((x) => x.id === id)!;
  let t = l.expect ?? l.spoken;
  for (const [a, b] of FIX) t = t.replace(a, b);
  // never break inside a number phrase: "74 to 94", "3.2 m", "24 square metres"
  return t.replace(/(\d[\d.,]*) to (\d)/g, "$1 to $2").replace(/(\d) (m|metres|square)(?=[\s.,]|$)/g, "$1 $2");
};
const split = (t: string, max = 42) => {
  const out: string[] = [];
  let cur = "";
  for (const w of t.split(" ")) {
    const glue = /\d[.,]?$/.test(cur) && /^(to|m|m²|metres|square)\b/.test(w); // keep "74 to 94", "3.2 m" together
    if ((cur + " " + w).trim().length > max && cur && !glue) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim();
    if (/[.:?!]$/.test(w) && cur.length > 18) { out.push(cur); cur = ""; }
  }
  if (cur) out.push(cur);
  return out;
};
const ts = (s: number) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), sec = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(h)}:${p(m)}:${p(sec)},${p(r, 3)}`;
};

let n = 0;
const W = words as unknown as Record<string, [string, number][]>;
for (const s of TIMELINE) {
  if (!s.vo) continue;
  const t = text(s.vo), dur = (voiceover as Record<string, number>)[s.vo], start = s.voStart / 30;
  const chunks = split(t);
  let pos = 0;
  const starts = chunks.map((c) => { const k = pos / t.length; pos += c.length + 1; return k * dur; });
  const snap = (x: number) => { const w = (W[s.vo!] ?? []).map((e) => e[1]).find((v) => Math.abs(v - x) < 0.45); return w ?? x; };
  chunks.forEach((c, i) => {
    const a = start + (i === 0 ? 0 : snap(starts[i]));
    const b = i + 1 < chunks.length ? start + snap(starts[i + 1]) - 0.05 : start + dur + 0.3;
    console.log(`${++n}\n${ts(a)} --> ${ts(b)}\n${c}\n`);
  });
}
