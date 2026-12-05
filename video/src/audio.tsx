import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile } from "remotion";
import { cue, scene, TIMELINE, TOTAL_FRAMES, type SceneId } from "./timeline";
import { CLIP, clipFrame, FROM, LENS, LFROM } from "./clips";

// Bed level between lines, ducked level under narration, ramp frames. Voice lands ~10 dB over the bed.
const BED = 0.4;
const DUCK = 0.12;
const RAMP = 8;
// Encoded MP4 audio lags picture by ~2 frames (measured by cross-correlating SFX probes). Re-measure if codec/rate changes.
const OUTPUT_AUDIO_OFFSET_F = 2;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Sfx = { scene: SceneId; f: number | [string, number?]; src: string; volume: number; len?: number; note: string };

// One declarative table. `f` is frames from the scene start, or [fragment, nth] to pin to a spoken word of the scene's VO.
// Every row names the on-screen action it belongs to. Real samples only (scripts/fetch-mixkit.sh), no synthetic beeps.
const SFX: Sfx[] = [
  { scene: "s01_hook", f: 8, src: "transition/wind-pass-vibrate", volume: 0.16, len: 150, note: "air down the aisle" },
  { scene: "s02_stat", f: ["74"], src: "impact/bass-hit-short", volume: 0.3, note: "the number lands" },
  { scene: "s04_title", f: 4, src: "transition/air-woosh-deep", volume: 0.26, len: 80, note: "whoosh into the title" },
  { scene: "s05_zone", f: ["pinch"], src: "ui/switch-tap", volume: 0.26, note: "pinch: show blind area" },
  { scene: "s05_zone", f: ["red"], src: "ui/switch-click-quick", volume: 0.12, note: "red chip" },
  { scene: "s05_zone", f: ["amber"], src: "ui/switch-click-quick", volume: 0.1, note: "amber chip" },
  { scene: "s05_zone", f: ["yellow"], src: "ui/switch-click-quick", volume: 0.09, note: "yellow chip" },
  { scene: "s06_engine", f: ["three"], src: "text/typewriter-hit-soft", volume: 0.12, note: "three heights" },
  { scene: "s08_walkin", f: clipFrame(LENS.walk.pop, LFROM.s08), src: "ui/zone-chime", volume: 0.42, len: 50, note: "the Lens's own walk-in chime" },
  { scene: "s07_surprise", f: clipFrame(CLIP.orbit.drag, FROM.s07), src: "ui/switch-tap", volume: 0.12, note: "cursor grabs the scene" },
  { scene: "s09_driver", f: clipFrame(LENS.driver.swap - 0.15, LFROM.s09), src: "ui/switch-tap", volume: 0.24, note: "pinch: Driver's eyes (Lens view swaps)" },
  { scene: "s10_load", f: clipFrame(LENS.load.lands - 0.15, LFROM.s10), src: "ui/switch-tap", volume: 0.22, note: "pinch: Load on forks" },
  { scene: "s10_load", f: clipFrame(LENS.load.lands, LFROM.s10), src: "impact/hit-weak", volume: 0.28, note: "load lands on the forks (Lens)" },
  { scene: "s14_web", f: clipFrame(CLIP.land.click, FROM.s14), src: "ui/switch-tap", volume: 0.24, note: "click: Try the demo" },
  { scene: "s14_web", f: clipFrame(CLIP.land.open, FROM.s14), src: "transition/air-woosh-quick", volume: 0.14, note: "demo opens" },
  { scene: "s12_build", f: 14, src: "text/typewriter-hit-soft", volume: 0.1, note: "git log appears" },
  { scene: "s13_proof", f: ["seven"], src: "ui/switch-light", volume: 0.2, note: "7/7 passed" },
  { scene: "s13_proof", f: ["37"], src: "ui/switch-click-quick", volume: 0.16, note: "37 passed" },
  { scene: "s16_close", f: ["it"], src: "ui/zone-chime", volume: 0.18, len: 50, note: "chime echo before the end card" },
];

const TRANSITION_SWOOSH = ["transition/swoosh-slow", "transition/transition-soft"];

/** Duck every bed under any VO window (scenes without VO are skipped — interpolate needs increasing input). */
const duck = (f: number) => {
  let open = 1;
  for (const s of TIMELINE) if (s.turns.length) open = Math.min(open, interpolate(f, [s.voStart - RAMP, s.voStart, s.voEnd, s.voEnd + RAMP], [1, 0, 0, 1], clamp));
  return DUCK + (BED - DUCK) * open;
};

// Several beds = a score that changes mood with the story (grave → hopeful → swell). One bed is fine for a promo.
const BEDS = [{ src: "music/vastness.mp3", from: 0, to: TOTAL_FRAMES, gain: 1, fadeIn: 30, fadeOut: 90 }];

/** The bed thins under the honest scene and comes back for the close. */
const thin = (f: number) => {
  const a = scene("s15_honest"), b = scene("s16_close");
  return interpolate(f, [a.start, a.start + 30, b.start, b.start + 30], [1, 0.6, 0.6, 1], clamp);
};

const at = (frame: number) => Math.max(0, Math.round(frame - OUTPUT_AUDIO_OFFSET_F));
const sfxFrame = (s: Sfx) => {
  const sc = scene(s.scene);
  return typeof s.f === "number" ? sc.start + s.f : sc.voStart + (s.f[0] ? cue(sc.vo!, s.f[0], s.f[1] ?? 0) : 0);
};

export const Soundtrack: React.FC<{ bgm: boolean }> = ({ bgm }) => (
  <>
    {TIMELINE.flatMap((s) =>
      s.turns.map((t) => (
        <Sequence key={`vo-${t.vo}`} from={s.start + t.from} durationInFrames={t.to - t.from + 15} layout="none" name={`VO ${t.vo}`}>
          <Audio src={staticFile(`vo/${t.vo}.wav`)} />
        </Sequence>
      )),
    )}
    {SFX.map((s, i) => (
      <Sequence key={i} from={at(sfxFrame(s))} durationInFrames={s.len ?? 45} layout="none" name={s.note}>
        <Audio src={staticFile(`sfx/${s.src}.mp3`)} volume={s.volume} />
      </Sequence>
    ))}
    {TIMELINE.slice(1).map((s, i) => (
      <Sequence key={`cut-${s.id}`} from={at(s.start - 8)} durationInFrames={40} layout="none" name={`cut into ${s.id}`}>
        <Audio src={staticFile(`sfx/${TRANSITION_SWOOSH[i % 2]}.mp3`)} volume={0.1} />
      </Sequence>
    ))}
    {bgm &&
      BEDS.map((b) => (
        <Sequence key={b.src} from={b.from} durationInFrames={b.to - b.from} layout="none" name={b.src}>
          <Audio src={staticFile(b.src)} loop volume={(f) => b.gain * duck(b.from + f) * thin(b.from + f) * interpolate(f, [0, b.fadeIn, b.to - b.from - b.fadeOut, b.to - b.from], [0, 1, 1, 0], clamp)} />
        </Sequence>
      ))}
  </>
);
