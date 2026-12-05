# BlindZone: demo video script (for AI Video Studio)

Written for the `ai-video-studio` pipeline. The voiceover is the clock: one spoken line per scene, the tool generates and measures each line, then times every scene and on-screen beat to it. Real captures are used wherever the product exists; generated footage only where it can't be filmed (no real, identifiable people).

## 1. Brief (confirm before generating)

| Field | Value |
|---|---|
| Purpose / venue | Devpost × Snap "Learn AR with SPECS" Round 2 submission. Public on YouTube. |
| Audience | Hackathon judges (Design, Technical Implementation incl. CLAD/MCP/LEAF, Innovation, Presentation), then anyone in warehouse safety. |
| Core claim | BlindZone paints a forklift driver's blind area on the real floor at real size, warns you when you walk in, and lets you see it from the driver's seat. |
| Must-show | The problem → the Lens in the Lens Studio preview (zone, walk-in chime + label, driver's eyes, load) → how it was built (plan first, CLAD + MCP) → proof (7 LEAF scenarios, 37 unit tests) → web explorer → honesty (logic proven / feel unproven) → close. |
| Runtime / aspect | **Under 3:00** (target ~2:45), 16:9, 1080p. |
| Language | English. Narrator: calm, clear, a little grave (Gemini TTS voice **Charon**, tempo 1.07). |
| Real footage | Screen recordings of the Lens Studio preview, the LEAF panel, the terminal and the web explorer (see the capture list). |
| Generated footage | Warehouse B-roll for scenes 1, 3 and 16 only. No faces, no real people, no brand logos. Disclosed on the end card. |
| Stats | Only these, each listed in section 7 (the video project keeps them in its own `public/ATTRIBUTION.md`): 74–94 US forklift deaths a year, 2011–2017 (BLS); OSHA 29 CFR 1910.178(n)(4); NIOSH three target heights; red 18.1 → 24.3 m² inside the 12 m zone (BlindZone engine). |
| Limits | No Snap/Spectacles logos beyond what the hackathon allows; say "Snap SPECS" in words. Don't claim it makes anyone safe. |
| Delivery | Mastered MP4 at −14 LUFS, plus a no-music cut. |

**Look suffix for every generated plate/clip (`LOOK`):**
`cinematic 35mm, shallow depth of field, cool LED high-bay warehouse light, light haze, muted teal-and-amber grade, safety-yellow accents, slow camera, no text, no logos, no readable signage, no identifiable faces`

## 2. Scenes

About 314 words at ~2.2 words/s ≈ 2:23 of speech, plus leads and tails ≈ **2:45**.

| # | id | Voiceover (spoken) | Visual | On-screen text / beat (cue word) | Sound |
|---|---|---|---|---|---|
| 1 | `s01_hook` | A forklift driver sits two metres up, behind a steel mast. Some of the floor around them, they simply cannot see. | **Veo**: low angle down a warehouse aisle, a counterbalance forklift rolls toward camera and stops; the mast fills the frame. | none | Music bed in (low, tense pad). Distant reverse beeper. |
| 2 | `s02_stat` | Between twenty eleven and twenty seventeen, forklifts killed seventy-four to ninety-four U.S. workers every year. | **Motion graphic** on near-black: big number counts up. | "74–94 US workers killed a year" on "seventy-four"; small "Source: BLS, 2011–2017" | Soft impact on the number. |
| 3 | `s03_gap` | New workers are told: stay out of the blind spot. Nobody shows them where it is. | **Veo**: worker in hi-vis seen from behind, looking at a forklift across an aisle; shallow focus. | "Where is it?" on "Nobody" | none |
| 4 | `s04_title` | BlindZone paints that blind spot on the floor, at real size, around a full-size forklift. | **Title card**: BlindZone wordmark (red square), "A Lens for Snap SPECS". Cross-fade into the preview. | "BlindZone" on "BlindZone" | Whoosh into the title. |
| 5 | `s05_zone` | One pinch, and the floor lights up. Red: a standing adult is hidden. Amber: someone crouching. Yellow: only the floor. | **Capture A**: Lens Studio preview, pinch **Show blind area**; the zone appears. | Colour chips appear one by one on "Red", "Amber", "Yellow" | UI click on "pinch". |
| 6 | `s06_engine` | Behind it, sight lines run from the driver's eye to every ten-centimetre square of floor, at NIOSH's three target heights. | **Motion graphic**: side view, eye point, rays to floor cells at 0, 0.9 and 1.5 m; blocked rays turn red. | "0 m · 0.9 m · 1.5 m" on "three" | Soft ticks as rays draw. |
| 7 | `s07_surprise` | The surprise: the long blind areas aren't behind the counterweight. They're strips fanning out from the mast and the guard posts. | **Capture**: `docs/screens/01-zone.png` with a slow push (Ken Burns), or the web explorer's overview orbit. | Highlight the strips on "strips" | none |
| 8 | `s08_walkin` | Walk into one, and a chime plays once. The floor ahead says: Driver can't see you here, three point two metres in front of the forks. | **Capture B**: preview, WASD onto the ring; the label appears on the floor. | none (the label is in the shot) | **Use the project's chime** `Assets/GeneratedSFX/zone_chime.wav` on "chime". |
| 9 | `s09_driver` | Then pinch Driver's eyes. You're in the seat, and the spot you just stood on is hidden behind the mast. | **Capture C**: press E about 90 cm, pinch **Driver's eyes**; the red strips line up behind the lift cylinder and post. | Circle the hidden spot on "hidden" | UI click on "pinch". |
| 10 | `s10_load` | Add a load, and red grows from eighteen to twenty-four square metres. When a load blocks the view, O.S.H.A. says: travel with it trailing. | **Capture D**: pinch **Load on forks**; the red wedge opens; zoom on the card's "18.1 → 24.3 m²". | "18.1 → 24.3 m² (inside the 12 m zone)" on "eighteen"; "OSHA 1910.178(n)(4)" small | Low thud as the load lands. |
| 11 | `s11_card` | The controls stay out of your way, dimmed until you look down at them, so your eyes stay on the floor. | **Capture E**: look ahead (card dim), look down (card lights up). | none | none |
| 12 | `s12_build` | It was planned first, the design brief committed before any code, then built by a coding agent through CLAD and the Lens Studio M.C.P. | **Capture F**: `git log` showing the brief commit before the first code commit; then the agent terminal driving Lens Studio (scene building). | "Plan → CLAD → Lens Studio MCP" on "CLAD" | Keyboard texture, low. |
| 13 | `s13_proof` | Every done criterion has a LEAF test. All seven pass in the preview, and thirty-seven unit tests check the engine, including closed-form shadow checks. | **Capture G**: LEAF panel running DC1–DC7, all PASSED; cut to the terminal `npm test` → 37 passed. | "7/7 LEAF ✓" on "seven"; "37 unit tests ✓" on "thirty-seven" | Two soft confirm blips. |
| 14 | `s14_web` | The same engine runs in a browser too, so anyone can walk into the red without glasses. | **Capture H**: web explorer landing → tour step 3 (walk into the red) → driver's seat. | "Same engine, in the browser" | none |
| 15 | `s15_honest` | What's proven: the logic. What isn't: how it feels on real glasses, on a real machine. And it never says a spot is safe. | **Card**: two columns "Logic proven ✓" / "Feel unproven: needs real glasses". | Columns appear on "proven" and "isn't" | Music thins out. |
| 16 | `s16_close` | BlindZone. See where the driver can't, before you're standing in it. | **Veo**: slow pull-back down the aisle, the forklift parked; then the end card. | End card: BlindZone · "Built for Learn AR with SPECS" · repo link · "Some footage is AI-generated." | Music resolves; last chime echo. |

## 3. `src/vo-lines.json` (drop-in)

```json
[
  { "id": "s01_hook", "voice": "Charon", "style": "Calm, grave documentary narrator. Read exactly this text and nothing else.", "spoken": "A forklift driver sits two metres up, behind a steel mast. Some of the floor around them, they simply cannot see." },
  { "id": "s02_stat", "voice": "Charon", "style": "Calm, grave documentary narrator. Read exactly this text and nothing else.", "spoken": "Between twenty eleven and twenty seventeen, forklifts killed seventy-four to ninety-four U.S. workers every year.", "expect": "Between 2011 and 2017, forklifts killed 74 to 94 US workers every year." },
  { "id": "s03_gap", "voice": "Charon", "style": "Calm, grave documentary narrator. Read exactly this text and nothing else.", "spoken": "New workers are told: stay out of the blind spot. Nobody shows them where it is." },
  { "id": "s04_title", "voice": "Charon", "style": "Calm narrator, a touch warmer, presenting a solution. Read exactly this text and nothing else.", "spoken": "BlindZone paints that blind spot on the floor, at real size, around a full-size forklift." },
  { "id": "s05_zone", "voice": "Charon", "style": "Clear product narrator, measured pace. Read exactly this text and nothing else.", "spoken": "One pinch, and the floor lights up. Red: a standing adult is hidden. Amber: someone crouching. Yellow: only the floor." },
  { "id": "s06_engine", "voice": "Charon", "style": "Clear product narrator, measured pace. Read exactly this text and nothing else.", "spoken": "Behind it, sight lines run from the driver's eye to every ten-centimetre square of floor, at NIOSH's three target heights.", "expect": "Behind it, sight lines run from the driver's eye to every 10 centimetre square of floor, at NIOSH's three target heights." },
  { "id": "s07_surprise", "voice": "Charon", "style": "Clear narrator, a hint of surprise on the first words. Read exactly this text and nothing else.", "spoken": "The surprise: the long blind areas aren't behind the counterweight. They're strips fanning out from the mast and the guard posts." },
  { "id": "s08_walkin", "voice": "Charon", "style": "Clear product narrator; slight pause before the quoted label. Read exactly this text and nothing else.", "spoken": "Walk into one, and a chime plays once. The floor ahead says: Driver can't see you here, three point two metres in front of the forks.", "expect": "Walk into one, and a chime plays once. The floor ahead says: Driver can't see you here, 3.2 metres in front of the forks." },
  { "id": "s09_driver", "voice": "Charon", "style": "Clear product narrator. Read exactly this text and nothing else.", "spoken": "Then pinch Driver's eyes. You're in the seat, and the spot you just stood on is hidden behind the mast." },
  { "id": "s10_load", "voice": "Charon", "style": "Clear product narrator. Read exactly this text and nothing else.", "spoken": "Add a load, and red grows from eighteen to twenty-four square metres. When a load blocks the view, O.S.H.A. says: travel with it trailing.", "expect": "Add a load, and red grows from 18 to 24 square metres. When a load blocks the view, OSHA says: travel with it trailing." },
  { "id": "s11_card", "voice": "Charon", "style": "Clear product narrator, lighter. Read exactly this text and nothing else.", "spoken": "The controls stay out of your way, dimmed until you look down at them, so your eyes stay on the floor." },
  { "id": "s12_build", "voice": "Charon", "style": "Clear narrator, matter-of-fact. Read exactly this text and nothing else.", "spoken": "It was planned first, the design brief committed before any code, then built by a coding agent through CLAD and the Lens Studio M.C.P.", "expect": "It was planned first, the design brief committed before any code, then built by a coding agent through CLAD and the Lens Studio MCP." },
  { "id": "s13_proof", "voice": "Charon", "style": "Clear narrator, confident. Read exactly this text and nothing else.", "spoken": "Every done criterion has a LEAF test. All seven pass in the preview, and thirty-seven unit tests check the engine, including closed-form shadow checks.", "expect": "Every done criterion has a LEAF test. All seven pass in the preview, and 37 unit tests check the engine, including closed-form shadow checks." },
  { "id": "s14_web", "voice": "Charon", "style": "Clear narrator, inviting. Read exactly this text and nothing else.", "spoken": "The same engine runs in a browser too, so anyone can walk into the red without glasses." },
  { "id": "s15_honest", "voice": "Charon", "style": "Calm, honest narrator, slower. Read exactly this text and nothing else.", "spoken": "What's proven: the logic. What isn't: how it feels on real glasses, on a real machine. And it never says a spot is safe." },
  { "id": "s16_close", "voice": "Charon", "style": "Calm narrator, warm, a beat of space after the name. Read exactly this text and nothing else.", "spoken": "BlindZone. See where the driver can't, before you're standing in it." }
]
```

## 4. Capture list (record these yourself; the pipeline can't drive Lens Studio)

Record at 1920×1080, 30 fps, with system audio for the chime. Keep each clip 6–10 s; the timeline trims to the voiceover.

| Clip | What to record | Used in |
|---|---|---|
| **A** | Lens Studio, Preview = SPECS. Click **Show blind area** on the card. | s05 |
| **B** | Walk (WASD) from the start to the cyan ring until the label appears; keep audio. | s08 |
| **C** | On the ring: press **E** to rise about 90 cm, then **Driver's eyes**; drag to look at the mast. | s09 |
| **D** | **Load on forks**; then zoom the recording on the card's "Red: 18.1 → 24.3 m²". | s10 |
| **E** | Look straight ahead (card dim), then look down at the card (lights up). | s11 |
| **F** | Terminal: `git log --oneline --reverse` showing "Approve the BlindZone design brief" before "Add the blind-area engine"; then a few seconds of the agent session building the scene. | s12 |
| **G** | LEAF panel running DC1 to DC7 (all PASSED); terminal `npm test` → "37 passed". | s13 |
| **H** | Web explorer (`cd web && npm run dev`): landing → Start the tour → step 3 → step 4. The skill's `scripts/capture.mjs` can capture this one. | s14 |

Fallback stills (slow pushes) if a recording is missing: `docs/screens/01-zone.png` to `06-card-lit.png`.

## 5. Generated visuals (Veo / Gemini)

All prompts end with the LOOK suffix. Approve the still plates before generating video.

- **s01_hook:** "Low-angle shot down a long warehouse aisle between tall pallet racks, a yellow counterbalance forklift rolls slowly toward camera and stops, its steel mast filling the upper frame, " + LOOK
- **s03_gap:** "Over-the-shoulder view from behind a warehouse worker in a hi-vis orange vest and hard hat, out of focus in the foreground, looking across an aisle at a parked forklift, " + LOOK
- **s16_close:** "Slow pull-back down an empty warehouse aisle at night, a parked yellow forklift under high-bay lights, haze in the light beams, " + LOOK

## 6. Sound

- **Music:** one calm, slightly tense ambient-electronic bed (Mixkit, licence recorded), ducked under the voice; it thins at s15 and resolves at s16.
- **SFX:** the project's own chime (`Assets/GeneratedSFX/zone_chime.wav`) at s08 on "chime" and an echo at s16; soft UI clicks on "pinch" (s05, s09); a whoosh into the title (s04); low thud for the load (s10); two confirm blips (s13).

## 7. Attribution rows (copy into the video project's `public/ATTRIBUTION.md`)

- BLS, Fatal occupational injuries involving forklifts, 2011–2017: https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017-chart1-data.htm
- US OSHA 29 CFR 1910.178(n)(4) (travel with the load trailing): https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.178
- NIOSH blind-area diagrams (three target heights): https://www.cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/
- Red area 18.1 → 24.3 m²: BlindZone engine, `docs/build-report.md`
- Generated footage (s01, s03, s16): Google Veo, disclosed on the end card.

## 8. Production notes (as made, 2026-12-05)

The film was built with this script in [`video/`](../video) (Remotion project from the AI Video Studio pipeline). Rebuild: `cd video && npm i`, put `GEMINI_API_KEY` in `video/.env`, then `py -3 scripts/voice.py --lang en --takes 2 --tempo 1.07`, `py -3 scripts/words.py`, `node scripts/capture-web.mjs` (web dev server on :5178), `npm run render`, `bash scripts/master.sh out/film.mp4 out/film-master.mp4`. Generated media (voice, plates, captures, music) is not committed; `video/public/ATTRIBUTION.md` lists every source.

What changed from the plan (final cut approved by the war-room council, `docs/review/05-video-council.md`):
- **Real Lens Studio screen recordings** of the Lens running in the Preview (Lens Studio 5.23.2, SPECS 27): the full editor, the zone overview, a WASD walk onto the marked spot (floor label + the Lens's chime), driver's eyes and the load. Scenes 8–10 pair each with a smaller web-demo inset (visible cursor, click ripples, W A S D overlay).
- **No Veo.** Scenes 1, 3 and 16 are slow Ken Burns moves over Gemini stills, disclosed on the end card.
- **New logo** (`docs/brand/`) animates on the title and end card.
- **Scene 6** is a simplified top-view illustration (labelled). **Scene 11** shows only the lit card (no recording of the dimmed state). **Scene 12** shows the real `git log` and the build-session MCP tally.
- **Claims corrected after review:** s04 "around a full-size forklift"; s10 OSHA stated as conditional; s13 "including closed-form shadow checks"; s15 "Meant for training around a parked forklift."
- Captions: `video/public/BlindZone-demo.en.srt`. Runtime 2:34.6.
