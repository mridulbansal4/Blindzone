# BlindZone

**A Lens for Snap SPECS that paints a forklift driver's blind area on the floor around the machine. Walk into the red and a chime tells you the driver can't see you. Then swap into the driver's seat and see why.**

Built for Devpost × Snap **Learn AR with SPECS** (Round 2). Planned with the Devpost Learn skill pack (`plan-lens`), built by a coding agent through **CLAD** and the **Lens Studio MCP**, and it runs in the **Lens Studio preview** (Lens Studio 5.23.2, Spectacles Interaction Kit, UI Kit, LEAF).

## For judges
| What to look for | Where |
|---|---|
| The plan, written before any Lens code | [`devpost/design-brief.md`](devpost/design-brief.md) and the git history: the brief is committed before the first code commit |
| The engine (pure TypeScript, no Lens APIs) | [`Assets/Scripts/core/`](Assets/Scripts/core) |
| Evidence the engine is right | [`tests/`](tests): `npm install && npm test` runs 37 unit tests, including closed-form shadow checks |
| The Lens (scene, components, LEAF scenarios) | [`Assets/`](Assets) and the Lens Studio project `BlindZone.esproj` |
| Top view of the computed zone, as text | `npx vite-node scripts/print-zone.ts` (add `--load` or `--eye=1.75`) |
| LEAF results per done criterion, build decisions, known gaps | [`docs/build-report.md`](docs/build-report.md) |
| Preview screenshots | [`docs/screens/`](docs/screens) |
| Try it in a browser (same engine, three.js) | [`web/`](web): `cd web && npm install && npm run dev` |

## The problem
Forklifts kill 74 to 94 US workers a year (BLS, fatal occupational injuries involving forklifts) and seriously injure thousands more, many of them pedestrians the driver never saw. New warehouse workers get told "stay out of the blind spot". Nobody shows them where it is. NIOSH's manual method for mapping a vehicle's blind area takes a team, a light or a sight line at the driver's eye position, and a tape measure, and it produces a top-down diagram the worker still has to imagine on the real machine.

**BlindZone puts that diagram on the floor where your feet are, at real size, and lets you stand in the driver's seat.**

## Who it's for
New warehouse workers in their first week, and the safety trainers who induct them.

## How it works
1. **Show blind area.** The engine casts a sight line from the driver's eye to every 10 cm floor cell around the forklift (12 m × 12 m) at NIOSH's three target heights: floor level, 0.9 m and 1.5 m. Each line is tested against the forklift's parts as boxes (counterweight, body, seat back, overhead-guard posts, mast uprights, lift cylinder, carriage, forks):
   - **red**: hidden at 1.5 m, 0.9 m and the floor, so a standing adult can't be seen
   - **amber**: hidden at 0.9 m and the floor, so a crouching worker can't be seen
   - **dim yellow**: only the floor is hidden (feet, dropped items, someone who has fallen)
2. **Walk-in warning.** Step into red or amber and a chime plays once, with a label on the floor ahead of you, e.g. *"Driver can't see you here · 3.1 m in front of the forks"*.
3. **Driver's eyes.** Swap to the driver's eye point (190 cm, a default). The spot you just stood on is behind the mast upright.
4. **Load on forks** (stretch). Put a 1.8 m pallet load on the lowered forks and the red area ahead grows. This is why US OSHA 1910.178(n)(6) requires driving with the load trailing when it blocks the forward view.

## In the Lens Studio preview (SPECS)
<table>
<tr>
<td align="center"><img src="docs/screens/01-zone.png" width="150" alt="Blind area on"><br><b>1. Show blind area</b><br>Red strips fan out from the mast and guard posts; a yellow band rings the truck.</td>
<td align="center"><img src="docs/screens/02-walk-in-label.png" width="150" alt="Walk-in label"><br><b>2. Walk in</b><br>Standing on the marked point: chime, and the label on the floor ahead.</td>
<td align="center"><img src="docs/screens/03-drivers-eyes.png" width="150" alt="Driver's eyes"><br><b>3. Driver's eyes</b><br>The red strips sit exactly behind the lift cylinder and guard post.</td>
</tr>
<tr>
<td align="center"><img src="docs/screens/04-load-on-forks.png" width="150" alt="Load on forks"><br><b>4. Load on forks</b><br>The load blocks the forward view: red area 18.1 → 24.3 m².</td>
<td align="center"><img src="docs/screens/05-control-card.png" width="150" alt="Control card"><br><b>5. Control card</b><br>UI Kit buttons, red m² before and after, driver-height slider.</td>
<td align="center"><img src="docs/screens/06-card-lit.png" width="150" alt="Card lit"><br><b>6. Card lights up</b><br>Dimmed to 35% until you look down at it.</td>
</tr>
</table>

The tall frames are the SPECS preview: AR content only draws inside the display band in the middle.

## Done criteria: LEAF results
Each done criterion in the brief has a LEAF scenario in [`Assets/Scripts/Tests/`](Assets/Scripts/Tests). The scenarios press the real UI Kit buttons through LEAF's SIK interactor and assert on `BlindZoneController.getState()`. All seven pass in the Lens Studio preview (verified in the Lens log, Dec 5 2026):

| Scenario | Criterion | Result | Measured |
|---|---|---|---|
| `DC1_ShowBlindArea` | 1. Zone appears within 1 s | **PASSED** | Precomputed in about 300 ms. Red 18.1 m², yellow band 7.0 m² |
| `DC2_WalkInChime` | 2. Walk-in chime and label | **PASSED** | "Driver can't see you here · 3.2 m in front of the forks"; one chime; label hides when you step out |
| `DC3_DriversEyes` | 3. Driver's eyes and back | **PASSED** | Eye point 0 cm from the camera, forks 0° off your view; the spot you stood on is red |
| `DC4_Reset` | 4. Reset | **PASSED** | Zone hidden, back on the start point (< 5 cm) |
| `DC5_Load` | 5. Load on forks (stretch) | **PASSED** | Red 18.1 → 24.3 m² |
| `DC6_Height` | 6. Driver height 175–205 cm (stretch) | **PASSED** | Yellow 10.5 → 5.5 m², red 18.1 → 17.3 m² |
| `DC7_CardDims` | Card dimmed until you look at it | **PASSED** | Opacity 0.35 looking ahead, 1.0 looking at the card |

## How the Lens is built
- **One frame conversion.** Everything forklift-relative sits under `ForkliftRoot`, whose local frame is the engine's metre frame scaled ×100. The pure-TypeScript engine in `core/` is imported as is; no blind-area logic is copied into Lens scripts.
- **The stand-in is the engine's geometry.** `ForkliftStandIn` re-applies every part's box from `forkliftParts()` on start, so what you see is exactly what the sight lines are tested against.
- **One floor plane.** `BlindZoneController` writes one pixel per 10 cm cell into a 120×120 procedural texture (nearest filtering, alpha blend) on a single quad 0.5 cm above the floor. Clear cells are black and transparent, which also suits the additive display.
- **Walk-in.** `WalkInMonitor` maps the camera into the forklift frame every frame and calls the engine's `levelAt`, `shouldChime` and `labelFor`; a short spatial chime (generated with CLAD, LowLatency playback) plays once on entering red or amber.
- **Driver's eyes.** A device-tracked camera can't be moved, so `DriversEyes` moves the warehouse instead: `WorldRoot` is shifted and turned so the driver's eye lands on your head, facing along the forks. Reset re-anchors the world on your start point.
- **Control card.** UI Kit buttons and slider, 55 cm ahead and 25 cm below eye level (12 cm to the left so it never covers the floor you're looking at), dimmed until you look down at it.

## What the engine found (and why the story changed)
The first plan put the walk-in moment 3 m behind the counterweight. The geometry says otherwise. A counterweight about 1.15 m tall, below a 1.9 m eye, can only hide a standing adult within centimetres of the truck. The long blind areas on a counterbalance forklift are the **strips that fan out from the mast uprights, the lift cylinder and the overhead-guard posts**, because those rise above the driver's eye. The brief was amended before any code, and a unit test pins the honest result ("a standing adult 3 m behind the counterweight is visible").

## Evidence: closed-form tests
For an eye at height *H* and a wall of height *h* whose far face is *d* away, a target of height *t* is hidden out to *D = d·(H − t)/(H − h)* (similar triangles, the same construction NIOSH's manual method uses). A pillar taller than the eye hides a wedge whose width grows as *D/d*. [`tests/blindGrid.closedForm.test.ts`](tests/blindGrid.closedForm.test.ts) checks the engine against these formulas for four walls (including the forklift's counterweight and a pallet load) and three pillar distances, each to within one 10 cm cell.

## Logic proven / feel unproven
| | Status |
|---|---|
| Blind-area geometry matches closed-form shadows | **Logic proven** (unit tests) |
| Zone, chime, label, driver's-eyes swap, reset, load, height, card dimming work in the preview | **Logic proven** (7 LEAF scenarios pass, see above) |
| Comfort of an 8–12 m floor zone through a 32°-wide display | **Feel unproven**: needs real glasses |
| Real forklift recognition and real floor placement | **Stand-in**: the forklift is a real-size model labelled `Forklift (stand-in)` |
| A single fixed eye point | **Simplification**: ISO 13564-1 tests a range of eye positions; real drivers move their heads |

**BlindZone is a training aid. It never tells you a spot is safe.**

## Numbers and sources
- Forklift class: 5,000 lb sit-down counterbalance truck. Overall dimensions from a Toyota 7FBH25 spec listing: 2.29 m to the fork face, 1.17 m wide, mast 2.13 m, overhead guard 2.11 m. All part sizes below that, the 1.07 m forks, the 1.9 m eye height and the 1.8 m load are defaults chosen to match the class (see [`forklift.ts`](Assets/Scripts/core/forklift.ts)).
- NIOSH, Construction Equipment Visibility and blind-area diagrams (three target heights; manual method): https://www.cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/
- ISO 13564-1, Powered industrial trucks: test methods for verification of visibility: https://www.iso.org/standard/51092.html
- US OSHA 29 CFR 1910.178(n)(6): https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.178
- BLS, Fatal occupational injuries involving forklifts: https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017.htm

## Run it
1. Open `BlindZone.esproj` in Lens Studio 5.23.2 (or later 5.2x with the same packages). Set the Preview device to SPECS.
2. In Interactive Preview: WASD to walk, Q/E down/up, right-drag to look, click to pinch. The ring on the floor to the right is the marked point.
3. Before **Driver's eyes**, press E to rise about 90 cm. The preview camera sits 1.0 m above its own floor, and the driver's eye is 1.9 m up, so without it the preview's floor hides the forks.
4. LEAF: open the LEAF panel and run `DC1_ShowBlindArea` … `DC7_CardDims`.
5. Engine tests: `npm install`, then `npm test`.

## Pre-existing work
Only the SPECS Base Template, Spectacles Interaction Kit, Spectacles UI Kit and LEAF from Snap, plus the Devpost Learn skill pack. Everything else was written during the submission period.
