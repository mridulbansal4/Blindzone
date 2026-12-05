<h1 align="center"><img src="docs/brand/blindzone-lockup.png" width="440" alt="BlindZone"></h1>

<p align="center"><b>See a forklift's blind spot before you step into it.</b></p>

<p align="center">
A world-scale AR training Lens for <b>Snap Spectacles (SPECS)</b>, planned with the <b>Devpost Learn skill pack</b>,<br>
built with <b>CLAD</b> in <b>Lens Studio 5.23.2</b> through the <b>Lens Studio MCP</b>, and tested with <b>LEAF</b>.
</p>

<p align="center">
<a href="https://github.com/mridulbansal4/Blindzone/actions/workflows/ci.yml"><img src="https://github.com/mridulbansal4/Blindzone/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
<img src="https://img.shields.io/badge/LEAF-7%2F7%20passing-2ea44f" alt="LEAF 7/7 passing">
<img src="https://img.shields.io/badge/unit%20tests-37%20passing-2ea44f" alt="37 unit tests passing">
<img src="https://img.shields.io/badge/Lens%20Studio-5.23.2-ff3b2f" alt="Lens Studio 5.23.2">
<img src="https://img.shields.io/badge/platform-Snap%20Spectacles-141413" alt="Snap Spectacles">
<a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-blue" alt="MIT licence"></a>
</p>

<p align="center">
<a href="https://youtu.be/TVclkddlZLY"><b>▶ Demo video</b></a> &nbsp;•&nbsp;
<a href="https://blindzone.duckdns.org"><b>Live web demo</b></a> &nbsp;•&nbsp;
<a href="https://devpost.com/software/hi-rgaenv"><b>Devpost</b></a> &nbsp;•&nbsp;
<a href="#run-it"><b>Run it</b></a>
</p>

<p align="center">
<a href="#overview">Overview</a> · <a href="#for-judges-criteria--evidence">For judges</a> · <a href="#the-problem">Problem</a> · <a href="#how-it-works">How it works</a> · <a href="#evidence">Evidence</a> · <a href="#architecture">Architecture</a> · <a href="#honest-limits">Limits</a> · <a href="#project-structure">Structure</a>
</p>

---

## Overview

<a href="https://youtu.be/TVclkddlZLY"><img src="docs/brand/youtube-thumbnail.png" width="100%" alt="Watch the BlindZone demo video (2:34)"></a>

**BlindZone paints a forklift driver's blind area on the floor around a life-size virtual forklift.** Walk into the red and a chime tells you the driver can't see you. Then swap into the driver's seat and see why.

<p>
<img src="docs/submission/gallery/03-walk-in.png" width="49%" alt="Walk into a blind strip: the floor label says Driver can't see you here, 3.2 m in front of the forks">
<img src="docs/submission/gallery/04-strips.png" width="49%" alt="The long blind areas are strips fanning out from the mast and guard posts">
<img src="docs/submission/gallery/05-drivers-eyes.png" width="49%" alt="Driver's eyes: the spot you stood on is hidden behind the mast">
<img src="docs/submission/gallery/06-load.png" width="49%" alt="With a load on the forks, red grows from 18.1 to 24.3 square metres">
</p>

| At a glance | |
|---|---|
| **Problem** | New warehouse workers are told to stay out of the driver's blind spot, but nobody can see it. |
| **Who it's for** | New warehouse hires in their first week, and the safety trainers who induct them. |
| **What it does** | Shows the blind area at real size (red, amber, yellow), chimes once when you walk in, puts you in the driver's seat, and shows how a load grows the red area (18.1 → 24.3 m²). |
| **Why glasses** | A blind spot is a place on the floor. You learn it by standing in it, hands-free, with your eyes on the floor. |
| **Scope** | Verified in the Lens Studio preview (SPECS 27 device profile) by LEAF and unit tests; not yet run on physical Spectacles. A training aid that never says a spot is safe. |

## For judges: criteria → evidence

| Judging criterion | What to look at | Where |
|---|---|---|
| **Technical: planned with the Devpost Learn skill pack** | The design brief and its done criteria, committed before any code (`3c034c5` before `447c5e7`) | [`devpost/design-brief.md`](devpost/design-brief.md) |
| **Technical: built with CLAD, Lens Studio and the Lens Studio MCP** | 153 Lens Studio MCP calls and the CLAD skills used during the build | [`docs/evidence/mcp-tool-calls.md`](docs/evidence/mcp-tool-calls.md) |
| **Technical: it works** | All 7 LEAF scenarios RUNS → PASSED in the Lens Studio preview; 37 unit tests incl. closed-form shadow checks; CI on every push | [`docs/evidence/leaf-run-2026-12-05.log`](docs/evidence/leaf-run-2026-12-05.log), [`tests/`](tests), [CI](https://github.com/mridulbansal4/Blindzone/actions) |
| **Technical: how it is built** | Pure TypeScript blind-area engine shared by the Lens, the tests and the web demo; Lens components and LEAF scenarios | [`Assets/Scripts/core/`](Assets/Scripts/core), [`Assets/Scripts/`](Assets/Scripts), [`Assets/Scripts/Tests/`](Assets/Scripts/Tests) |
| **Design: a complete product experience** | One floor plane, a chime that plays once, a control card that dims until you look down, driver's eyes, load and height | [How it works](#how-it-works), [`docs/build-report.md`](docs/build-report.md) |
| **Innovation** | The blind spot becomes a place you stand in; the mast-strip finding (the long blind areas are strips from the mast and guard posts, not behind the counterweight) | [What the engine found](#what-the-engine-found-and-why-the-story-changed) |
| **Presentation** | 2:34 demo with real Lens Studio screen recordings, captions, and a live browser demo | [Video](https://youtu.be/TVclkddlZLY), [live demo](https://blindzone.duckdns.org), [`video/`](video) |
| **Honesty and review** | Independent AI code review, a review of the review, war-room verdicts, fix log, honest limits | [`docs/review/`](docs/review), [Honest limits](#honest-limits) |
| **Run it yourself** | Open `BlindZone.esproj` in Lens Studio 5.23.2 (Preview: SPECS 27); `npm test`; `cd web && npm install && npm run dev` | [Run it](#run-it) |

## The problem

US forklift incidents killed **74 to 94 workers a year from 2011 to 2017** ([BLS](https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017-chart1-data.htm)). New warehouse workers are told to "stay out of the blind spot". Nobody shows them where it is.

NIOSH maps a vehicle's blind area with a team, a seated driver and a surveyed floor grid. A lab version uses lamps at the driver's eye point and traces their shadows. Either way, the result is a top-down diagram that the worker still has to imagine on the real machine.

**BlindZone puts that diagram on the floor where your feet are, at real size, and lets you sit in the driver's seat.**

## How it works

1. **Show blind area.** The engine casts a sight line from the driver's eye to every 10 cm floor cell in a 12 m × 12 m zone around the forklift. It does this at NIOSH's three blind-area target heights: the floor, 0.9 m and 1.5 m. Each line is tested against the forklift's parts as boxes (counterweight, body, seat back, overhead-guard posts, mast uprights, lift cylinder, carriage, forks).
   - **Red:** hidden at 1.5 m and below. A standing adult can't be seen.
   - **Amber:** hidden at 0.9 m and below. We read this as a crouching worker; NIOSH's own 0.9 m reference is a traffic barrel.
   - **Yellow:** only the floor is hidden (feet, dropped items, someone who has fallen).
2. **Walk-in warning.** Step into red or amber and a chime plays once. A label on the floor ahead reads, for example, *"Driver can't see you here · 3.2 m in front of the forks"*.
3. **Driver's eyes.** Swap to the driver's eye point (190 cm, a default). The spot you just stood on is hidden behind the mast upright.
4. **Load on forks** (stretch). Put a 1.8 m pallet load on the lowered forks and the red area ahead grows. This is why [OSHA 29 CFR 1910.178(n)(4)](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.178) requires driving with the load trailing when it blocks the forward view.
5. **Driver height** (stretch). A 175–205 cm slider shows how the zone changes with the driver.

The control card has three big buttons, a load toggle and the slider. It sits about 55 cm ahead and 25 cm below eye level, and stays dimmed until you look down at it.

## Evidence

### Done criteria (LEAF, Lens Studio preview)

Each done criterion in the brief has a LEAF scenario. The scenarios press the real UI Kit buttons through LEAF's SIK interactor and assert on `BlindZoneController.getState()`. Run log: [`docs/evidence/leaf-run-2026-12-05.log`](docs/evidence/leaf-run-2026-12-05.log).

Areas are measured inside the 12 m × 12 m zone. The red strips behind the mast continue beyond it.

| Scenario | Criterion | Result | Measured |
|---|---|---|---|
| `DC1_ShowBlindArea` | 1. Zone appears within 1 s | **PASSED** | Precomputed in about 300 ms. Red 18.1 m², yellow 7.0 m² |
| `DC2_WalkInChime` | 2. Walk-in chime and floor label | **PASSED** | "Driver can't see you here · 3.2 m in front of the forks". Chimes once; the label hides when you step out |
| `DC3_DriversEyes` | 3. Driver's eyes, and back | **PASSED** | Eye point 0 cm from the camera, forks 0° off your view; the spot you stood on is red |
| `DC4_Reset` | 4. Reset | **PASSED** | Zone hidden, back on the start point (< 5 cm) |
| `DC5_Load` | 5. Load on forks (stretch) | **PASSED** | Red 18.1 → 24.3 m²; a point 1.7 m beyond the load goes from clear to red |
| `DC6_Height` | 6. Driver height 175–205 cm (stretch) | **PASSED** | Yellow 10.5 → 5.5 m², red 18.1 → 17.3 m² |
| `DC7_CardDims` | Card dimmed until you look at it | **PASSED** | Opacity 0.35 looking ahead, 1.0 looking at the card |

### The engine (unit tests)

For an eye at height *H* and a wall of height *h* whose far face is *d* away, a target of height *t* is hidden out to **D = d·(H − t)/(H − h)**. This is the similar-triangles shadow behind every blind-area diagram. A pillar taller than the eye hides a wedge whose width grows as D/d.

[`tests/blindGrid.closedForm.test.ts`](tests/blindGrid.closedForm.test.ts) checks the engine against these formulas, each to within one 10 cm cell. It covers four walls (including the counterweight and a pallet load) and three pillar distances. [`tests/forklift.test.ts`](tests/forklift.test.ts) checks every non-occupied cell: wherever a taller target is hidden, every lower one is too.

### What the engine found (and why the story changed)

The first plan put the walk-in moment 3 m behind the counterweight. The geometry says otherwise. A 1.15 m counterweight, below a 1.9 m eye, can hide a standing adult only within centimetres of the truck.

The long blind areas on a counterbalance forklift are the **strips that fan out from the mast uprights, the lift cylinder and the overhead-guard posts**, because those rise above the driver's eye. The brief was amended before any code. A unit test pins the honest result: a standing adult 3 m behind the counterweight is visible.

## Architecture

```
                 Assets/Scripts/core/   (pure TypeScript, metres, forklift frame)
                 visibility · blindGrid · forklift · describe · types
                        │                   │                    │
          ┌─────────────┘                   │                    └──────────────┐
          ▼                                 ▼                                   ▼
   Lens (Lens Studio)                 tests/ (vitest)                     web/ (three.js)
   ForkliftRoot = engine frame ×100   closed-form shadows,                same grid, same labels,
   BlindZoneController → texture      consistency, story facts            landing + 4-chapter demo
   WalkInMonitor · DriversEyes
   ControlCard · ForkliftStandIn
   LEAF scenarios DC1–DC7
```

- **One frame conversion.** Everything forklift-relative sits under `ForkliftRoot`, whose local frame is the engine's metre frame scaled ×100. No blind-area logic is copied into the Lens or the web.
- **The stand-in is the engine's geometry.** `ForkliftStandIn` re-applies every part's box from `forkliftParts()` on start, so what you see is exactly what the sight lines are tested against.
- **One floor plane.** One pixel per 10 cm cell in a 120 × 120 procedural texture (nearest filtering, alpha blend) on a single quad 0.5 cm above the floor. Clear cells are transparent, which also suits the additive display.
- **Driver's eyes.** A device-tracked camera can't be moved, so `WorldRoot` (floor, racks, forklift, zone) moves instead: the driver's eye lands on your head, facing along the forks. Reset re-anchors the world on your start point.

### Tech stack

| Layer | Technology |
|---|---|
| Platform | Snap Spectacles (SPECS), Lens Studio 5.23.2, SPECS Base Template |
| Interaction and UI | Spectacles Interaction Kit (pinch), Spectacles UI Kit (control card) |
| Agentic build | Devpost Learn skill pack (`plan-lens`), CLAD (ls-clad plugin) in Claude Code, Lens Studio MCP |
| Testing | LEAF 3.0.0 (7 scenarios in the preview), Vitest (37 unit tests), GitHub Actions CI |
| Engine | Pure TypeScript, no Lens APIs (`Assets/Scripts/core/`) |
| Web demo | three.js 0.170, Vite 5.4, deployed at [blindzone.duckdns.org](https://blindzone.duckdns.org) |
| Demo video | Remotion, real Lens Studio screen recordings, Gemini TTS narration (disclosed) |

## Honest limits

| | Status |
|---|---|
| Blind-area geometry matches closed-form shadows | **Logic proven** (unit tests) |
| Zone, chime, label, driver's eyes, reset, load, height and card dimming in the preview | **Logic proven** (7 LEAF scenarios, [log](docs/evidence/leaf-run-2026-12-05.log)) |
| One fixed eye point | **Simplification.** ISO 13564-1 models a range of eye positions, with lamp pairs 75 mm apart for head movement. With two eyes or a moving head, the strips behind the thin (6 cm) guard posts would be shorter. Read them as an upper bound. |
| Floor height | **Preview only.** The warehouse sits on the preview's floor (y = −100 cm). On real glasses the floor would come from floor detection, which this build doesn't do. |
| Comfort of a 12 m floor zone through a narrow display | **Feel unproven.** Needs real glasses. |
| The forklift | **Stand-in.** A real-size model labelled `Forklift (stand-in)`. Part sizes beyond the published overall dimensions are defaults. |
| The racks | **Scenery.** Only the truck blocks sight lines. |
| LEAF in the Lens | The LEAF index and its screenshot helpers ship inside the Lens so the tests can run. A production Lens would strip them. |

**BlindZone is a training aid. It never tells you a spot is safe.**

## Run it

The repo uses **Git LFS** for meshes, the font, the chime, icons and some packages. Install it before cloning:

```sh
git lfs install
git clone https://github.com/mridulbansal4/Blindzone.git
```

**The Lens**
1. Open `BlindZone.esproj` in Lens Studio 5.23.2 (or a later 5.2x with the same packages). Set the Preview device to SPECS.
2. In Interactive Preview: WASD to walk, Q/E down/up, right-drag to look, click to pinch. The cyan ring on the floor to the right is the marked point.
3. Before **Driver's eyes**, press E to rise about 90 cm. The preview camera sits 1.0 m above its own floor and the driver's eye is 1.9 m up; without it, the preview's floor hides the forks.
4. Tests: open the LEAF panel and run `DC1_ShowBlindArea` … `DC7_CardDims`.

**The engine**

```sh
npm install
npm test          # 37 unit tests
npm run zone      # top view of the computed zone as text (add -- --load or -- --eye=1.75)
```

**The web demo**

```sh
cd web && npm install && npm run dev    # http://localhost:5178
```

## Project structure

```
BlindZone.esproj          Lens Studio project
Assets/Scripts/core/      the blind-area engine (pure TypeScript, shared)
Assets/Scripts/           Lens components (controller, walk-in, driver's eyes, control card, stand-in)
Assets/Scripts/Tests/     LEAF scenarios DC1–DC7
tests/                    engine unit tests (Vitest)
web/                      browser landing page + 4-chapter demo (Vite, three.js)
video/                    the demo video project (Remotion) and its captions
scripts/                  engine utilities (print-zone, stand-in generator, probes)
devpost/                  the approved design brief (frozen; see errata)
docs/evidence/            LEAF run log, Lens Studio MCP tally
docs/review/              code review, review of the review, council verdicts, fix log
docs/brand/               logo, lockups, thumbnail
docs/submission/          Devpost text and gallery
docs/                     build report, screenshots, video script
AGENTS.md, CLAUDE.md      instructions the coding agent worked from
```

## Sources

- NIOSH, construction equipment visibility and blind-area diagrams (three target heights; manual method and lab test procedure): https://www.cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/
- ISO 13564-1, Powered industrial trucks: test methods for verification of visibility: https://www.iso.org/standard/51092.html
- US OSHA 29 CFR 1910.178(n)(4), travel with the load trailing when it obstructs the forward view: https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.178
- BLS, fatal occupational injuries involving forklifts, 2011–2017: https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017.htm
- Forklift class: 5,000 lb sit-down counterbalance truck. Overall dimensions from a Toyota 7FBH25 spec listing: 2.29 m to the fork face, 1.17 m wide, mast 2.13 m, overhead guard 2.11 m. All part sizes below that, the 1.07 m forks, the 1.9 m eye height and the 1.8 m load are defaults chosen to match the class ([`forklift.ts`](Assets/Scripts/core/forklift.ts)).

## Errata to the design brief

The brief in [`devpost/design-brief.md`](devpost/design-brief.md) is kept exactly as approved before any code. Two corrections:
- It cites OSHA 1910.178 **(n)(6)** for driving with the load trailing. The correct paragraph is **(n)(4)**. (n)(6) is "keep a clear view of the path of travel".
- Its example label says "3.1 m in front of the forks". The marked point the engine picks is 3.2 m.

## Credits

Pre-existing work used: the SPECS Base Template, Spectacles Interaction Kit, Spectacles UI Kit, LEAF and its dependencies from Snap, the Devpost Learn skill pack (`plan-lens`), three.js and Vite. Fonts and icons are listed in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Everything else was written during the submission period.

**Licence:** [MIT](LICENSE) for the project's own code, docs and logo. Third-party packages, template assets, fonts and icons keep their own terms ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
