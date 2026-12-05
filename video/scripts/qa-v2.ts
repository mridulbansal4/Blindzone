// QA frames for the interactive cut: two per scene plus the synced moments.
import { cue, scene } from "../src/timeline";
const out: string[] = [];
const ids = process.argv.slice(2);
for (const id of ids) { const x = scene(id as any); out.push(`${id}-a:${x.start + Math.round(x.duration * 0.45)}`, `${id}-b:${x.start + x.duration - 30}`); }
const w = scene("s08_walkin"); out.push(`s08_warn:${w.start + w.lead + cue("s08_walkin", "chime") + 6}`);
const l = scene("s10_load"); out.push(`s10_on:${l.start + l.lead + cue("s10_load", "load") + 30}`);
const t = scene("s04_title"); out.push(`s04_mid:${t.start + t.lead + 10}`);
console.log(out.join(" "));
