// Moments in the real web-demo recordings (seconds into each public/live/*.mp4), measured from the video pixels
// (the screencast timeline drifts from wall-clock, so logged times are not used). Clips end on a held last frame.
export const CLIP = {
  land: { src: "web-land", click: 3.6, open: 3.73 },
  orbit: { src: "web-orbit", drag: 2.6 },
  walk: { src: "web-walk", warning: 7.35 }, // the final 3.2 m warning; a neighbouring 3.5 m strip pops at 5.8–6.3 s
  driver: { src: "web-driver", chapter: 2.6 },
  load: { src: "web-load", off: 9.2, on: 12.2 },
} as const;

import { cue, scene } from "./timeline";
const L = (id: Parameters<typeof scene>[0]) => scene(id).lead / 30;

/** Where each scene starts reading its clip, chosen so the on-screen event lands on the spoken word. */
export const FROM = {
  s07: 1.8,
  s08: 6.45, // after the neighbouring strip; the 3.2 m warning (and the chime) land ~0.9 s in, just before the word "chime"
  s09: 1.6,
  s10: CLIP.load.on - (L("s10_load") + cue("s10_load", "load") / 30) - 0.25, // load lands just after "Add a load"
  s14: 1.2,
};
/** Scene-relative frame of a clip moment. */
export const clipFrame = (t: number, from: number) => Math.round((t - from) * 30);

/** Real screen recordings of the Lens running in the Lens Studio preview (public/live/lsv-*.mp4, cropped to the
 *  Preview panel, 984x2020; lsv-full = the whole Lens Studio window). Times are seconds into each clip. */
export const LENS = {
  full: { src: "lsv-full" },
  overview: { src: "lsv-overview" },
  walk: { src: "lsv-walk", pop: 3.0 }, // the floor label + red appear as the walk ends on the marked spot
  driver: { src: "lsv-driver", swap: 0.9 },
  load: { src: "lsv-load", lands: 1.4 },
} as const;
export const LFROM = {
  s08: LENS.walk.pop - (L("s08_walkin") + cue("s08_walkin", "chime") / 30), // label pops on "chime"
  s09: Math.max(0, LENS.driver.swap - (L("s09_driver") + cue("s09_driver", "pinch") / 30)),
  s10: Math.max(0, LENS.load.lands - (L("s10_load") + cue("s10_load", "load") / 30)),
};
