# BlindZone: formal review

Reviewer: independent senior review. Date: 2026-12-05. Commit reviewed: `e76cecd` on `main` (equal to `origin/main`). The working tree also has uncommitted deletions of `.agents/skills/plan-lens/*` and `.claude/skills/plan-lens/*`, and `.claude/launch.json` is untracked.

## Summary verdict

BlindZone is a well-scoped, honest and unusually well-evidenced hackathon entry. The engine is a clean, Lens-free TypeScript module (slab test, grid, forklift model). The Lens and the web explorer both import it unchanged. The unit tests compare it against closed-form shadow geometry, and every internal number in the docs reproduces exactly from the engine.

The weak spots are in the claims, not the code:
- One regulation is cited to the wrong paragraph.
- The headline "red m²" figure depends on the size of the 12 m grid, because the main red wedges never end.
- The NIOSH method is described inaccurately.
- The LEAF "7/7 PASSED" results are stated in prose, with no committed log.

On the code side there are a few Lens robustness problems: a stale card status, recomputing on every slider move, and LFS-backed assets with no clone instructions. All of the above can be fixed before the deadline.

| Criterion | Score /10 | One-line justification |
|---|---|---|
| Design | 7.5 | Strong spatial story (floor at real size, walk-in, driver's seat) with a clear brief and good honesty framing. Amber is almost absent (0.7 m²), and the single-eye model overstates the thin-post strips the story relies on. |
| Technical Implementation | 8 | One engine shared by Lens, web and tests, a closed-form-tested slab caster, a clean cm/m frame boundary, and real CLAD/MCP/LEAF use. Held back by the unverifiable LEAF evidence, stale UI state and main-thread recompute on slider drag. |
| Innovation | 7 | Turning NIOSH/ISO blind-area diagrams into a walk-in AR overlay with a driver-seat swap is a fresh, useful framing. The underlying technique (ray-casting a grid against boxes) is standard. |
| Presentation | 7 | The README is clear, judge-oriented and candid ("logic proven / feel unproven"), backed by screenshots and a web demo. Points lost for the wrong OSHA paragraph, the grid-dependent headline metric, over-claimed BLS framing and tracked tooling clutter. |

## Method

What I ran:
- `npm test` at the repo root: **3 files, 37 tests, all passed** (vitest 3.2.7, 574 ms).
- `cd web && npm install && npm run build`: **succeeded**. `tsc --noEmit` was clean. Vite 5.4.11 built `index.html` (11.9 kB), CSS (11.4 kB) and JS (542.9 kB, 140.1 kB gzip). `npm install` reported **2 vulnerabilities (1 moderate, 1 high)**: the esbuild dev-server advisory via vite ≤ 6.4.3.
- `npx vite-node scripts/print-zone.ts`: red 18.1 m², amber 0.7, floor-only 7.0, occupied 2.6. With `--load`: red 24.3, amber 0.7, floor-only 6.2, occupied 3.8.
- `npx vite-node scripts/probe-points.ts`, plus two scratch probes (not committed). These covered:
  - areas at 1.75, 1.9 and 2.05 m, with and without the load
  - the marked point and which part occludes it
  - red area for 12, 16 and 24 m grids
  - monotonicity of the hidden heights
  - edge cases in `whereRelative` and `gridDims`
  - compute timing in Node (4–15 ms per grid)
- `git log`, `git ls-files`, `git lfs ls-files`, `git status --ignored`, a secret-pattern `git grep`, and history checks for `*.pem` / `.env*`.

What I read:
- Every file in `Assets/Scripts/core/`, `Assets/Scripts/*.ts`, `Assets/Scripts/Tests/*.ts`, `tests/*.ts` and `scripts/*.ts`.
- `web/src/{main,world}.ts`, plus a skim of `textures.ts`, `style.css`, `index.html` and `web/*.json`.
- `README.md`, `docs/build-report.md`, `docs/video-script.md`, `devpost/design-brief.md` and `web/README.md`.
- `.gitignore`, `.gitattributes`, `.claude/settings.json`, `.serena/project.yml`, `skills-lock.json` and `jsconfig.json`.
- Targeted greps of `Assets/Scene.scene`: the slider default is 0.5, `palletLoad` is disabled at start, and an `AiPreviewAgent Handler` object is present.

External sources I checked are listed in the claims table. Per the brief, I did not open Lens Studio or run LEAF.

## Findings

| ID | Sev | Area | File:line | Finding | Evidence | Recommended fix |
|---|---|---|---|---|---|---|
| F1 | High | Docs / claims | README.md:34; devpost/design-brief.md:100; docs/video-script.md:17, 39, 103 | The OSHA citation is the wrong paragraph. 1910.178(n)(6) is "look in the direction of, and keep a clear view of the path of travel". The load-trailing rule is **(n)(4)**. | osha.gov 1910.178 text: (n)(4) reads "If the load being carried obstructs forward view, the driver shall be required to travel with the load trailing." | Change every "(n)(6)" to "(n)(4)" (README, brief, video script on-screen text and attribution row). |
| F2 | High | Claims / metric design | README.md:44, 57, 61; web/index.html:130; docs/video-script.md:10, 39; BlindZoneController.ts:353-357 | The red m² figure is set by the 12 m × 12 m window, not by the forklift. The mast uprights (2.13 m), front and rear guard posts (2.11 m) and the lift cylinder (top 1.9 m, equal to the eye height) rise to or above the 1.9 m eye, so their 1.5 m shadows never end. 64 red cells touch the grid border. | Same engine, other grid sizes: 12 m gives 18.1 → 24.3; 16 m gives 31.8 → 43.9; 24 m gives 71.1 → 90.5 m². | Always say "red area inside the 12 m × 12 m zone". Better: report a bounded metric, e.g. red m² within 5 m of the truck, or "% of floor within 3 m hidden from a standing adult". Keep the qualitative "load grows red" claim, which holds at every grid size. |
| F3 | Medium | Claims | README.md:20, 77; tests/blindGrid.closedForm.test.ts:9-10 | The NIOSH manual method is described wrongly. It uses a 5-person crew, a surveyor's transit and polar grid, and a seated driver who reports what they can see while turning head and torso. It does not use "a light at the driver's eye" or a tape measure. Light filaments belong to the ISO 5006-based **test procedure**, not the manual method. | cdc.gov …/manual-method.html (crew, transit, level rod, "driver remains seated… normal driving posture"); cdc.gov …/test-procedure (light filaments). | Reword: "NIOSH's blind-area diagrams (made with a seated driver and a surveyed grid, or in the lab with lamps at the eye point)". Change the test comment to cite the ISO 5006 / ISO 13564-1 light method. |
| F4 | Medium | Engine fidelity | core/forklift.ts:17-19, 46-54; core/blindGrid.ts:65-81 | The model uses one fixed cyclopean eye. ISO 13564-1 defines the lighting as representing "the range of positions of the operator's eyes, including head and body movement", with up to 9 lamps and pairs 75 mm apart. With 6 cm guard posts, two eyes 65–75 mm apart, or any head movement, the umbra is much shorter or gone. A large share of the red strips is therefore an upper bound. Also, `liftCylinder` top = 1.9 m = `eyeHeightDefault`, a knife-edge that creates an unbounded centre strip at the default eye height only. | ISO 13564-1:2012 §3.9, §6.1.1, §6.3.2 (iteh preview). Probe: the centre strip at (0, 2.6) is red at 1.9 m; at 2.05 m it ends near z ≈ 4.3. | Cheapest: say plainly in the README that the strips behind 6 cm posts would shrink with binocular vision and head movement. Better: hide a target only if it is hidden from every eye in a small set, e.g. ±37.5 mm lateral; the change is about 5 lines in `classifyPoint`. Move the cylinder top off the eye height, e.g. 1.80 m. |
| F5 | Medium | Evidence | README.md:53-63, 83; docs/build-report.md:5-17; web/index.html:129 | "All seven pass… verified in the Lens log" is unsupported in the repo. No LEAF log, panel screenshot or recording is committed. The unit-test claim is reproducible; the LEAF claim is not. | `git ls-files` shows no LEAF output. The `[LEAF] DC*` JSON lines the kit prints (BlindZoneTestKit.ts:28-30) are not saved anywhere. | Commit `docs/leaf-run-2026-12-05.log` with the `[LEAF]` lines and PASS markers, plus a LEAF-panel screenshot. Link both from the README table. |
| F6 | Medium | Lens performance | ControlCard.ts:236-238; BlindZoneController.ts:178-185, 234-240 | Each slider value change triggers a full synchronous `computeBlindGrid`: 14,400 cells × up to 3 rays × 15 boxes, plus a 57,600-byte texture upload. The build report says one compute takes about 300 ms in the preview. Over the 30 cm range with the 0.5 cm threshold, a drag can queue about 60 recomputes, so expect visible hitches, worse on Specs hardware. | build-report.md:11 ("computed in about 300 ms"); the 0.0049 m threshold at BlindZoneController.ts:180. | Recompute on slider release, or throttle to at most 1 every 250 ms. Alternatively precompute 7 heights (175…205 cm step 5) at start and swap textures. |
| F7 | Medium | Lens correctness (UI) | BlindZoneController.ts:350-358, 152-161, 178-185 | The card status is stale. After the first load toggle, the status always shows `redBeforeM2 → redAfterM2`. It is not cleared by `reset()` and not refreshed when the eye height changes. Example: load on, then a height change; the card still says "18.1 → 24.3" while the grid holds different values. | Code path: `refreshCard` checks `redBeforeM2 > 0 \|\| redAfterM2 > 0` and nothing ever resets them. | Zero both in `reset()`. Show "before → after" only while the load state differs from baseline. Otherwise show the live `areaOfLevel(grid, RED)`. |
| F8 | Medium | Repo / reproducibility | .gitattributes:9-10 | `Assets/**/*` and `Packages/**/*` binaries are Git LFS pointers: the font, meshes, chime, icons, `Leaf.lspkg`, `Bitmoji 3D.lsc` and `AiPreviewAgentInspect.lspkg`. The README never mentions LFS. A clone without git-lfs gives pointer files and a broken Lens project. The `.lspkg` handling is mixed: SIK and UIKit are plain blobs, Leaf is LFS. | `git lfs ls-files` lists 12 files; `git show HEAD:"Assets/Fonts/Atkinson Hyperlegible.ttf"` starts with `version https://git-lfs.github.com/spec/v1`. | Add "Requires Git LFS: `git lfs install` before cloning" to *Run it*. Verify with a fresh clone from GitHub that the LFS objects were actually pushed. |
| F9 | Medium | Hygiene | .agents/, .claude/skills/, agent/skills/, .serena/project.yml:2, jsconfig.json, Assets/Scene.scene:1210 | Tooling clutter is tracked and inconsistent:<br>- three copies of the `plan-lens` skill; two are deleted in the working tree but not committed, and the `agent/` copy's SKILL.md differs from the `.agents` copy<br>- `.serena/project.yml` with `project_name: "hihi"`<br>- `jsconfig.json` tracked although `/jsconfig.json` is in `.gitignore`<br>- `.claude/settings.json` (includes `includeCoAuthoredBy: false`)<br>- generic `CLAUDE.md` / `AGENTS.md` (Lens Studio agent boilerplate, "Get the Full Agent Toolkit")<br>- an enabled `AiPreviewAgent Handler` SceneObject plus the `AiPreviewAgentInspect` package in the shipped Lens<br>- an unused-looking `Bitmoji 3D.lsc` | `git ls-files`; `git status`; md5 mismatch on `agent/skills/plan-lens/SKILL.md`; `grep AiPreviewAgent Assets/Scene.scene`. | Commit the pending deletions and remove `agent/` and `.serena/`. Untrack `jsconfig.json`. Disable or remove the AiPreviewAgent handler (and package) for the submitted Lens. If you keep `CLAUDE.md`/`AGENTS.md` as process evidence, say so in the README, or move them to `docs/process/`. Keep `skills-lock.json` only if you cite it as evidence of plan-lens use. |
| F10 | Medium | Licensing | (repo root); README.md:104-105 | There is no LICENSE file in a public hackathon repo. Third-party assets are not credited: Atkinson Hyperlegible (OFL, which requires its notice to travel with the font), the Material-style icon PNGs, and `Echopark.hdr`. "Pre-existing work" omits three.js/Vite, the Bitmoji 3D and AiPreviewAgentInspect packages, and Google Fonts (Sofia Sans) used by the web page. | `git ls-files`: no LICENSE, no OFL.txt. | Add LICENSE (MIT or Apache-2.0) and a `THIRD_PARTY.md` (font OFL, icon source and licence, three.js MIT, Vite MIT, Snap packages). Extend "Pre-existing work". |
| F11 | Medium | Claims | README.md:20; docs/video-script.md:31 (s02); web/index.html:127 | The "74 to 94 a year" range is correct but is **2011–2017** data, presented in present tense. "Many of them pedestrians the driver never saw" is not supported by the cited factsheet: in 2017, pedestrian vehicular incidents were 9 of 74 (12%), with another 13 "struck by powered vehicle, non-transport". "Seriously injure thousands more" is not in the cited source. | BLS chart-1 data: 87, 93, 90, 85, 94, 91, 74 (2011–2017; sum 614). BLS factsheet 2017 event table. | Write "74–94 US workers a year (BLS, 2011–2017)". Replace "many of them pedestrians" with a sourced figure ("about 1 in 8 were pedestrians struck by vehicles, 2017"), or cite a source that supports it. Drop or source "thousands". |
| F12 | Low | Claims | README.md:28-31; core/types.ts:28-31; describe.ts:6-8 | The meanings given to NIOSH's heights are the project's own. NIOSH defines 900 mm as a construction barrel / channelizing device and 1500 mm as a 4'11" worker. "0.9 m = crouching worker" is a reasonable reinterpretation, but it is presented as NIOSH's. | cdc.gov constructionequipmentvisibilitydiagram ("The 900 mm plane represents the average height of a channelizing device"). | Write "NIOSH's three target heights (0, 0.9, 1.5 m); we read 0.9 m as a crouching worker". |
| F13 | Low | Web accessibility | web/src/main.ts:236-244, 240, 383-398 | Opening the demo does not move focus into it. The landing gets `aria-hidden="true"` but stays focusable and tabbable (use `inert`). The `role=status aria-live=polite` toast has its distance rewritten every frame while walking, which chatters in screen readers. | Code read. | Set `ui.landing.inert = true`, focus the first chapter button on open and restore focus on close. Write the toast text only when the level or the rounded distance changes. |
| F14 | Low | Web reduced motion | web/src/world.ts:325-333; main.ts:35, 82-90 | `prefers-reduced-motion` only disables `flyTo` and auto-rotate. The zone opacity "breathing", the ring pulse, the label bob and the beacon blink (sin(8t), about 1.3 Hz on/off) keep running. | Code read. | Pass `reducedMotion` into `world.update` and freeze those animations. |
| F15 | Low | Lens behaviour | WalkInMonitor.ts:111-120 | While paused (driver's eyes), `prevLevel` becomes CLEAR. Pressing "Back to my spot" on the red marked point therefore chimes again. Showing the zone while standing in red also chimes immediately. Possibly intended, but undocumented and untested. | `tick()` sets `lv = ZONE_CLEAR` when paused and `prevLevel = lv`. | Freeze `prevLevel` while paused, or document the re-chime. Add a LEAF assertion either way. |
| F16 | Low | Lens robustness | DriversEyes.ts:188-196, 228-243 | The start pose is captured after 3 frames ("tracking has settled"), which is a guess on device. `returnToStart` ignores `homeRot` pitch and roll and the WorldRoot scale (it rotates `startLocal` without scale). `onAwake` dereferences `worldRoot` without a null check. | Code read. | Capture on the first frame with valid tracking, or on first Show press. Assert unit scale on WorldRoot. Add guards. |
| F17 | Low | Lens robustness | BlindZoneController.ts:84-86, 242-280 | `textureSize` is an independent `@input`. If someone changes it from 120, the quad UVs still span the whole grid while pixels map 1:1 to cells, so the zone shifts or stretches with no error. | `writeTexture` fills `ix >= g.nx` with 0. | Drop the input and use `grid.nx` × `grid.nz`. |
| F18 | Low | Engine (labels) | core/describe.ts:16-25 | `whereRelative` measures to one box spanning the full truck width out to the fork tips. A point between the forks or just ahead of the fork face reports "0.0 m beside the forklift". With the load on, the distance ignores the 13 cm of load past the fork tips. | `whereRelative(0, 1.5)` and `whereRelative(0.5, 1.6)` both return "0.0 m beside the forklift". | Measure to the actual footprint boxes (body + forks + load) and classify "in front" by z > fork face. |
| F19 | Low | Test quality | tests/forklift.test.ts:184-192; Tests/DC5_Load.ts:18-19, 29; Tests/DC1_ShowBlindArea.ts:25; Tests/DC3_DriversEyes.ts:32 | Several tests are weaker than their names:<br>- "levels are monotonic" only asserts `red + amber + floor < 144`.<br>- DC5's comment says the probe "becomes red" but it asserts `>=`; it actually goes 0 → 3.<br>- DC1's "within 1 s" checks `lastComputeMs` from start-up, not press-to-visible latency.<br>- DC3's `spotLevel === 3` is true by construction, because the marked point is chosen as the centre of a red run. | Probe: `levelAt(0.6, 4.0)` goes 0 → 3. My non-monotonic-cell count is 0, so monotonicity holds but is not tested. | Make the monotonic test actually check each cell (if 1.5 m is hidden then 0.9 m and the floor are hidden). Use `toBe(3)` in DC5. Time from press to `zonePlane.enabled` in DC1. In DC3, also ray-test the camera to the spot via the engine in the swapped world. |
| F20 | Low | Tooling | package.json:7-10; README.md:14 | `npx vite-node` is documented but `vite-node` is not a declared dependency. It works only because vitest pulls it in. | package.json devDependencies: vitest only. | Add `"vite-node"` to devDependencies, or a `"zone": "vite-node scripts/print-zone.ts"` script. |
| F21 | Low | Web deps | web/package.json:15-17 | vite 5.4.11 pulls in the vulnerable esbuild (GHSA-67mh-4wv8-2f99, dev server only). | `npm audit`: 1 moderate, 1 high. | Bump to vite ≥ 5.4.21 (same major). |
| F22 | Low | Web performance | web/src/main.ts:98-100, 185, 230 | Every render of chapter 4's body, and every toggle, computes two extra full grids (`redWith(false)`, `redWith(true)`). | Code read. | Cache by `(eyeHeight, load)`. |
| F23 | Low | Scope honesty | web/src/world.ts:204-247; Lens racks (Rack_*.mat) | The racks are drawn but are not occluders, so the zone is painted through and behind them. The README says only the forklift's parts are tested, but the visuals invite the opposite reading. | Code read. | Add one line in the README and the web caption: "only the truck blocks sight lines; racks are scenery". |
| F24 | Low | Presentation | web/README.md:13; commit e76cecd | "Parktrace editorial style" names a third-party brand without explanation. A judge may read it as copying someone's design. | web/README.md:13. | Describe the style ("warm editorial, cream canvas, ink pill buttons") without the brand name. |
| F25 | Low | Docs | docs/video-script.md:17, 100 | Refers to `ATTRIBUTION.md` / `public/ATTRIBUTION.md`, which are not in this repo. | `git ls-files`. | Note that it lives in the video project, or add the attribution file here. |
| F26 | Nit | Engine docs | core/blindGrid.ts:135-139 vs 155-163 | The doc says "nearest to x = 0 … first run found walking outward", but the code picks the **widest** run and only breaks ties by centrality. | Code read. | Fix the comment. |
| F27 | Nit | Engine | core/blindGrid.ts:49-62 | `gridDims` rounds `size/cell`. For sizes that are not multiples of the cell, the grid covers more than the declared size, asymmetrically (size 1.25, cell 0.1 gives 13 cells = 1.3 m). | Probe output. | Assert divisibility or recompute `cell = size / n`. |
| F28 | Nit | Duplication | ControlCard.ts:237; Tests/BlindZoneTestKit.ts:44-50 | `175 + 30 * v` duplicates `FORKLIFT.eyeHeightMin/Max`. `clean()` sets 1.9 m directly, which leaves the UI slider wherever DC6 left it (1.0 = 205 cm), out of sync with state. | Code read. | Import the constants. Set `slider.currentValue = 0.5` in `clean()`. |
| F29 | Nit | Model plausibility | core/forklift.ts:20, 50 | `eyeHeightMax` 2.05 m equals the guard-roof underside (2.11 − 0.06), so the eye touches the roof. A real head would hit it about 10 cm earlier. | Code read. | Cap at about 1.95 m, or raise the roof slightly. Document the choice. |
| F30 | Nit | Consistency | README.md:32; brief:60, 75; tests/forklift.test.ts:200; world.ts:230, 235; Tests/ScreenshotStates.ts; .gitignore | Small inconsistencies:<br>- README and brief use "3.1 m" as the example while the actual label is 3.2 m.<br>- A test comment says the measured red-ahead is 17.0; it is 16.9.<br>- The rack top-shelf condition skips both pallets, leaving `bh = 0.45` dead.<br>- `ScreenshotStates.ts` holds `SHOT_Zone`.<br>- `.gitignore` repeats the Cache/Support/Workspaces/`*.lock` block.<br>- `BlindZoneController.onStart`'s missing-wiring guard is unreachable for non-`@allowUndefined` inputs. | Code read. | Tidy when convenient. |
| F31 | Nit | Naming | repo folder, .serena/project.yml:2; GitHub repo "Blindzone" | Folder `hihi`, Serena project name "hihi", GitHub repo `Blindzone`, project `BlindZone.esproj`. | `git remote -v`. | Rename the GitHub repo to `BlindZone`. Remove `.serena/`. The local folder name does not matter once clutter is gone. |

Positive notes, so the scores make sense:
- The cm/m boundary is handled in exactly one place (ForkliftRoot scale 100). WalkIn and DriversEyes consistently go through ForkliftRoot's transforms.
- The Lens texture mapping (UV v = 0 at z0, row 0 = iz 0) and the web mapping (row r holds iz = N−1−r after `rotateX(−π/2)`) are both correct. I derived the web one by hand. Because the zone is mirror-symmetric in x, an x flip would not be visible, but a z flip would, and none exists.
- `ForkliftStandIn` re-syncing meshes from `forkliftParts()` is good practice.
- `palletLoad` starts disabled, and the slider default of 0.5 maps to 190 cm.
- No secrets are tracked. `spk_debug_key.pem` is git-ignored and absent from history.

## Claims and sources

| Claim | Where | Status | Source | Note |
|---|---|---|---|---|
| Red 18.1 m² (default) | README:44, 57, 61; build-report:11, 15; web README; index.html:130 | VERIFIED (engine) | `npx vite-node scripts/print-zone.ts` | Inside the 12 m grid only; see F2. |
| Red 24.3 m² with the load | same | VERIFIED (engine) | `print-zone.ts --load` | Same caveat. |
| Yellow 10.5 → 5.5 m² at 175 → 205 cm | README:62; build-report:16; web README | VERIFIED (engine) | probe: floor-only 10.52 (1.75 m), 5.50 (2.05 m) | "Yellow" = `ZONE_FLOOR` (floor-only). |
| Red 18.1 → 17.3 m² at 175 → 205 cm | README:62; build-report:16 | VERIFIED (engine) | probe: 18.05 → 17.29 | |
| Yellow band 7.0 m² at 190 cm | README:57; build-report:11 | VERIFIED (engine) | print-zone | |
| "3.2 m in front of the forks" at the marked point | README:58; build-report:12 | VERIFIED (engine) | probe-points: marked (−1.65, 5.25) → "3.2 m in front of the forks", level 3 | README example text elsewhere says 3.1 m (F30). |
| Spot is "behind the mast upright" | README:33; brief:60 | VERIFIED (engine) | probe: 1.5 m ray to the marked point blocked by `mastUprightR` | |
| 37 unit tests | README:12; index.html:128; video:13 | VERIFIED | `npm test`: 37 passed | |
| 7 LEAF scenarios | README:53, 83; LeafIndex.ts:19-25 | VERIFIED (count) | LeafIndex registers DC1–DC7 plus 3 SHOT helpers | |
| All 7 LEAF scenarios PASSED (Dec 5) | README:53-63; build-report:5-17; index.html:129 | PLAUSIBLE-UNVERIFIED | none committed | No log or screenshot; not run by me (F5). |
| Zone computed in about 300 ms (Lens) | README:57; build-report:11 | PLAUSIBLE-UNVERIFIED | none | Node takes 4–15 ms; the LS VM is plausibly about 20× slower. |
| Brief committed before the first code commit | README:10; video:12 | VERIFIED | `git log`: 3c034c5 (02:34) brief, then 447c5e7 (02:40) engine | True but only 6 min apart. The whole build took about 1 h 42 min on Dec 5. |
| BLS: forklifts kill 74 to 94 US workers a year | README:20; index.html:127; video:17, 31 | VERIFIED (dated) | https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017-chart1-data.htm (87, 93, 90, 85, 94, 91, 74 for 2011–2017) | State the years (F11). |
| "many of them pedestrians the driver never saw" | README:20; video:31 | WRONG / unsupported by the cited source | https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017.htm | 2017: 9 of 74 were pedestrian vehicular incidents. |
| "seriously injure thousands more" | README:20 | PLAUSIBLE-UNVERIFIED | not in the cited factsheet | Needs its own source. |
| OSHA 29 CFR 1910.178(n)(6): load blocking forward view → travel with load trailing | README:34; brief:100; video:17, 39, 103 | WRONG (paragraph) | https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.178 | The rule is (n)(4); (n)(6) is "keep a clear view of the path of travel" (F1). |
| NIOSH blind-area diagrams use three target heights (floor, 0.9 m, 1.5 m) | README:28; brief:74; video:35 | VERIFIED | https://www.cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/ | NIOSH's meanings are barrel/channelizing device (0.9 m) and a 4'11" person (1.5 m) (F12). |
| NIOSH manual method uses "a team, a light or a sight line at the driver's eye position, and a tape measure" | README:20 | PARTLY WRONG | https://cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/manual-method.html | Team yes; no light (that is the lab procedure); transit and grid rather than a tape (F3). |
| Closed-form construction is "the same NIOSH's manual method uses with a light at the driver's eye" | tests/blindGrid.closedForm.test.ts:9-10; README:77 | WRONG (attribution) | same page; https://cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/test-procedure.html | The light-shadow construction is the ISO 5006-based test procedure. |
| ISO 13564-1 tests a range of eye positions | README:86; brief:113 | VERIFIED | https://www.iso.org/standard/51092.html; preview text https://cdn.standards.iteh.ai/samples/51092/bef932dd188e4da0bc94259dccc5581e/ISO-13564-1-2012.pdf (§3.9 "range of positions of the operator's eyes, including head and body movement"; §6.3.2 up to nine lights, pairs 75 mm apart) | Supports F4. |
| Toyota 7FBH25: 2.29 m to fork face, 1.17 m wide, mast 2.13 m, guard 2.11 m, 5,000 lb | README:91; forklift.ts:5-15; brief:73 | VERIFIED (third-party listing) | https://codeready.org/forklifts/toyota-forklifts/toyota-7fbh25-forklift (2290 mm; 1170.94 mm; mast lowered 2125.98 mm; OHG 2105 mm; 5,000 lb) | Consistent with ritchiespecs. Not checked against a Toyota data sheet. |
| "SPECS display about 32° wide" | README:84; brief:112 | PLAUSIBLE-UNVERIFIED | not checked | Not load-bearing. |
| LEAF 3.0.0 used because 4.0.1 needs InteractionKit 4.x | build-report:44 | PLAUSIBLE-UNVERIFIED | Packages/Leaf.lspkg present | Not checked inside the package. |

## Test assessment

Strengths:
- The closed-form suite (14 tests) is the best part of the evidence. It checks shadow ends for four walls at all applicable heights, a pillar wedge at 3 distances, and the "wall lower than target never hides it" case, each to within one cell.
- `visibility.test.ts` covers the slab-test essentials: through, beside, stops short, parallel, diagonal, and target on a face.
- `forklift.test.ts` pins the story-relevant facts: the marked point is red, the rear 3 m is honest, the load grows red ahead, and a shorter driver sees less.
- LEAF scenarios drive the real UI Kit buttons through the SIK interactor and assert on a single `getState()` snapshot. That is a good design for an agent-built Lens.

Gaps:
- No test of the zone texture mapping (Lens or web). The engine-to-pixel row mapping is the most likely silent regression; a 3-line test on a pure `rowFor(iz)` helper would cover it.
- No tests for the segment starting inside a box (returns true, which is correct), eye-on-face, `eps` behaviour, or `redStripCenterAt` tie-breaking and its "widest run" choice.
- No tests for `whereRelative` near the forks (F18) or for `gridDims` with non-multiple sizes (F27).
- The monotonicity test is misnamed (F19). Monotonicity does hold: I counted 0 non-monotonic cells.
- The timing test (`< 1 s` in Node) says nothing about Specs. The real budget is the LS number (about 300 ms), which only lives in prose.
- No unit coverage of the yaw math in `DriversEyes` (`yawOf`, the re-anchor formula). It is exercised only via LEAF DC3/DC4.
- LEAF results are not persisted (F5). DC5 and DC1 have weak assertions (F19). Nothing tests re-chime on unpause (F15) or card status after load + height (F7). The last one would have caught the stale-status bug.
- The web has no tests. Acceptable for a companion, since it reuses the tested engine.

## Repo hygiene / professionalism checklist

| Item | Status | Note |
|---|---|---|
| Secrets tracked | OK | Secret-pattern grep clean; `spk_debug_key.pem` ignored and never committed; `.mcp.json`, `.codex/`, `.cursor/` and `.claude/settings.local.json` ignored. |
| LICENSE | Missing | F10. |
| Third-party notices | Missing | Font OFL, icons, three.js/Vite, Snap packages (F10). |
| `.gitignore` coverage | Mostly OK | Duplicated block. `jsconfig.json` is ignored but tracked. `.claude/launch.json` untracked (decide). Empty `Plugins/` dir. |
| Git LFS documented | Missing | F8. |
| Tooling clutter (`.claude/`, `.agents/`, `agent/`, `.serena/`, `skills-lock.json`, `jsconfig.json`, `CLAUDE.md`, `AGENTS.md`) | Present | F9. Pending uncommitted deletions in the working tree. |
| Agent tooling inside the shipped Lens | Present | `AiPreviewAgent Handler` enabled in Scene.scene:1210 (F9). |
| Naming consistency | Mixed | `hihi` / `Blindzone` / `BlindZone` (F31). |
| README structure | Good | Judge table, problem, how it works, screenshots, LEAF table, build notes, honesty table, sources, run steps, pre-existing work. Needs LFS, licence and corrected citations. |
| Docs consistency | Mostly good | Numbers agree across README, build report, web README and the video script. Inconsistencies: 3.1 vs 3.2 m example; the chime "from the nearest red edge" in the brief vs "at your feet" in the build report (disclosed). |
| Build / test reproducibility | Good | `npm test` and `web` build pass first time. `vite-node` is undeclared (F20). Web deps have an audit warning (F21). |
| Commit history | Good | Clear, descriptive messages. The plan-first ordering is visible. |

## Prioritised fix list

Before the deadline (Dec 7). All are small:
1. **F1**: change OSHA (n)(6) to (n)(4) in the README, brief and video script. About 5 minutes.
2. **F2**: qualify every red-m² figure as "inside the 12 m × 12 m zone" (README, index.html stat, video script s10, card status). Optionally add a bounded metric. About 15 minutes.
3. **F11 / F3 / F12**: fix the BLS framing (years, pedestrian share), the NIOSH manual-method description and the closed-form test comment, and label the 0.9 m meaning as your interpretation. About 15 minutes.
4. **F5**: commit the LEAF log and a panel screenshot, and link them from the README. About 10 minutes once LS is open.
5. **F8**: add the Git LFS note to *Run it* and verify a fresh clone opens in Lens Studio. About 15 minutes.
6. **F9 / F10**: commit the pending skill deletions, remove `agent/` and `.serena/`, untrack `jsconfig.json`, and disable or remove the AiPreviewAgent handler. Add LICENSE and THIRD_PARTY notes. About 20 minutes.
7. **F7**: reset the card status on Reset and on height change. About 10 minutes, then re-run DC5 and DC6.
8. **F4 (wording only)**: one README sentence saying the thin-post strips are an upper bound for a single fixed eye, and that ISO uses lamp pairs 75 mm apart for head and body movement. About 5 minutes.
9. **F21**: bump vite to 5.4.21 and rebuild. About 5 minutes.

After the deadline:
- F4 (engine): multi-eye or head-movement visibility. Move the cylinder top off the eye height. Re-baseline the numbers.
- F6: throttle or precompute the height recompute. Profile on a device.
- F13 / F14: web focus management, `inert`, a quieter live region, and full reduced-motion support.
- F15–F19: Lens robustness (re-chime, start capture, texture size), `whereRelative` geometry, stronger tests (monotonicity, texture mapping, DC5 `toBe(3)`, DC1 latency).
- F20, F22–F31: declare `vite-node`, cache `redWith`, rack disclaimer, remove the brand reference, fix the nits and naming.
