# BlindZone

**A Lens for Snap SPECS that paints a forklift driver's blind area on the floor around the machine. Walk into the red and a chime tells you the driver can't see you. Then swap into the driver's seat and see why.**

<p>
<img src="docs/screens/01-zone.png" width="24%" alt="Blind area painted on the floor around the forklift">
<img src="docs/screens/02-walk-in-label.png" width="24%" alt="Floor label: Driver can't see you here, 3.2 m in front of the forks">
<img src="docs/screens/03-drivers-eyes.png" width="24%" alt="From the driver's seat, the red strips run behind the mast and guard posts">
<img src="docs/screens/04-load-on-forks.png" width="24%" alt="With a pallet load, a red wedge opens ahead of the forks">
</p>

Built for Devpost × Snap **Learn AR with SPECS** (Round 2):
- planned first with the Devpost Learn skill pack (`plan-lens`)
- built by a coding agent through **CLAD** and the **Lens Studio MCP**
- tested with **LEAF**
- runs in the **Lens Studio 5.23.2 preview** (Spectacles Interaction Kit, Spectacles UI Kit)

A browser version runs the same engine: see [`web/`](web).

## For judges

| What to look for | Where |
|---|---|
| The plan, written before any Lens code | [`devpost/design-brief.md`](devpost/design-brief.md). Commit `3c034c5` (brief) comes before `447c5e7` (first code). |
| The engine: pure TypeScript, no Lens APIs, shared by the Lens, the tests and the web demo | [`Assets/Scripts/core/`](Assets/Scripts/core) |
| Evidence the engine is right | [`tests/`](tests). `npm test` runs 37 unit tests, including closed-form shadow checks and a cell-by-cell consistency check. |
| Evidence the Lens works | [`docs/evidence/leaf-run-2026-12-05.log`](docs/evidence/leaf-run-2026-12-05.log): all 7 LEAF scenarios, RUNS → PASSED |
| The Lens | [`BlindZone.esproj`](BlindZone.esproj), [`Assets/`](Assets). Components in [`Assets/Scripts/`](Assets/Scripts), LEAF scenarios in [`Assets/Scripts/Tests/`](Assets/Scripts/Tests). |
| Build decisions and known gaps | [`docs/build-report.md`](docs/build-report.md) |
| An independent code review, the builder's response and the final verdict | [`docs/review/`](docs/review) |
| Try it in a browser | [`web/`](web): `cd web && npm install && npm run dev` |

## The problem

US forklift incidents killed **74 to 94 workers a year from 2011 to 2017** ([BLS](https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017-chart1-data.htm)). New warehouse workers are told to "stay out of the blind spot". Nobody shows them where it is.

NIOSH maps a vehicle's blind area with a team, a seated driver and a surveyed floor grid. A lab version uses lamps at the driver's eye point and traces their shadows. Either way, the result is a top-down diagram that the worker still has to imagine on the real machine.

**BlindZone puts that diagram on the floor where your feet are, at real size, and lets you sit in the driver's seat.**

Who it's for: new warehouse workers in their first week, and the safety trainers who induct them.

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
Assets/Scripts/core/      the engine (shared)
Assets/Scripts/           Lens components
Assets/Scripts/Tests/     LEAF scenarios
tests/                    engine unit tests (vitest)
web/                      browser landing page + demo (Vite, three.js)
scripts/                  engine utilities (print-zone, stand-in generator, probes)
devpost/                  the approved design brief (frozen; see errata)
docs/                     build report, screenshots, evidence, reviews, video script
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
