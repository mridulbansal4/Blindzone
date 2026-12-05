# Devpost submission: BlindZone (v2, after the council audit and four AI-judge reviews)

Paste each block into the matching Devpost field. Replace the two `PASTE … HERE` placeholders before submitting.

---

## Project name
BlindZone

## Elevator pitch (199 / 200 characters)
Warehouse hires can't see a forklift's blind spot. BlindZone, a Snap Spectacles Lens, paints it on the floor around a life-size virtual forklift, chimes when you step in, and shows why from the seat.

---

## About the project (paste as Markdown)

**BlindZone is a world-scale AR training Lens for Snap Spectacles.** It paints a forklift driver's blind area on the floor at real size, chimes when you walk into it, and puts you in the driver's seat to see why. The blind spot stops being a rule and becomes a place you can stand in.

*Planned with the Devpost Learn skill pack (`plan-lens`); built with CLAD in Lens Studio 5.23.2 through the Lens Studio MCP (153 calls); 7/7 LEAF scenarios pass in the preview.*

- **Problem:** new warehouse workers are told one rule, *stay out of the driver's blind spot*, but a blind spot is invisible. It is a shape on the floor that only exists from the driver's seat. Between 2011 and 2017, 74 to 94 U.S. workers died every year in incidents involving forklifts ([BLS](https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017-chart1-data.htm)).
- **Who it's for:** new warehouse hires, and the safety trainers who onboard them.
- **Why AR glasses:** a blind spot is a place on the floor. You learn it by standing in it, hands-free, with your eyes on the floor, not from a poster.

## The experience, end to end (what the video shows: 0:37 floor lights up · 1:07 walk-in chime · 1:17 driver's eyes · 1:25 load)
1. **Pinch: the floor lights up.** Around a life-size virtual counterbalance forklift, every 10 cm floor cell in a 12 m × 12 m zone is tested with a sight line from the driver's eye, at NIOSH's three blind-area target heights: 0, 0.9 and 1.5 m ([NIOSH](https://www.cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/)). **Red:** a standing adult is hidden. **Amber:** someone crouching. **Yellow:** only the floor.
2. **Walk in: a chime plays once.** A label appears on the floor ahead: *"Driver can't see you here · 3.2 m in front of the forks."* Step out and it goes away.
3. **Pinch "Driver's eyes": you are in the seat.** The view swaps to the driver's eye, and the spot you stood on is hidden behind the mast and the lift cylinder.
4. **Add a load.** With a 1.8 m-tall pallet load on the forks, red inside the zone grows from 18.1 to 24.3 m². That is why [OSHA 1910.178(n)(4)](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.178) says that if the load blocks the forward view, you travel with it trailing.

There is also a 175–205 cm driver-height slider. The control card dims until you look down at it, so your eyes stay on the floor.

**What's new:** posters and classroom rules *tell* you about the blind spot. BlindZone lets you *stand in it*, then see it from the seat. Building it also corrected our own assumption: the long blind areas are not behind the counterweight. They are narrow strips fanning out from the mast uprights, the lift cylinder and the overhead-guard posts. A unit test pins that result.

**Scope:** every step above is verified in the Lens Studio preview (SPECS 27 device profile) by LEAF scenarios and unit tests, and shown working in the video. It has not yet run on physical Spectacles. It is a training aid, and it never says a spot is safe.

## How we built it
- **Planned with the Devpost Learn skill pack** (`plan-lens`). The design brief was committed *before any code*, with six done criteria (four core, two stretch) and its "when things show" rules ([`devpost/design-brief.md`](https://github.com/mridulbansal4/Blindzone/blob/main/devpost/design-brief.md)). It was amended twice when the geometry disagreed, both times before any code.
- **Built with CLAD and the Lens Studio MCP in Lens Studio 5.23.2.** CLAD (the ls-clad plugin) in Claude Code drove the Lens build through 153 Lens Studio MCP calls ([tally](https://github.com/mridulbansal4/Blindzone/blob/main/docs/evidence/mcp-tool-calls.md)):
  - VirtualScene and scene-graphql built and wired the scene.
  - ExecuteEditorCode fixed packages.
  - RecompileTypeScript, PreviewPanel and MovePreviewCamera checked the preview.
  - run_leaf_scenario ran the tests.
- **SPECS Base Template, Spectacles Interaction Kit and Spectacles UI Kit** provide the pinch interaction and the control card.
- **A pure TypeScript blind-area engine** is shared by the Lens, the tests and a browser demo. It casts sight lines against the forklift's parts as boxes: counterweight, body, seat back, guard posts, mast uprights, lift cylinder, carriage, forks and load.
- **One floor plane with one texture**, one pixel per 10 cm cell, computed in about 300 ms in the preview. Clear cells are transparent, so the floor shows through on an additive display.
- **The walk-in chime** was generated with CLAD's algorithmic SFX engine, with no samples.
- **A web demo** (three.js) runs the same engine, so anyone can explore the zone without glasses: PASTE DEMO LINK HERE

## Evidence
- **LEAF:** 7/7 scenarios pass in the Lens Studio preview: one per done criterion (six) plus one for the card-dimming rule ([run log](https://github.com/mridulbansal4/Blindzone/blob/main/docs/evidence/leaf-run-2026-12-05.log)).
- **Unit tests:** 37, including closed-form shadow checks accurate to one 10 cm cell.
- **Reviews:** an AI review agent checked the code independently, a second agent reviewed that review, and a multi-agent panel checked the code and the claims. Findings and fixes are logged in [`docs/review/`](https://github.com/mridulbansal4/Blindzone/tree/main/docs/review).

## Challenges we ran into
- **Package versions.** The Lens Studio MCP preview-interaction tool timed out and, in the background, installed helper packages plus LEAF 4.0.1. All of them need InteractionKit 4, and the SPECS template ships Spectacles Interaction Kit, so compilation broke. We removed them through the Lens Studio MCP (asset-graphql and the Editor API), pinned LEAF 3.0.0 and drove every interaction through LEAF.
- **The geometry fought our assumptions.** The brief first put the walk-in moment behind the counterweight. The math showed that a standing adult there is visible, so we fixed the brief before writing code.
- **Designing for an additive display.** We chose transparent clear cells, a single texture and Normal blending so the zone should stay readable without a wall of colour. That is checked in the preview, not yet on glasses.
- **One eye point.** We model a single fixed eye, so the strips behind the thin guard posts are an upper bound. The video says so on screen.

## Accomplishments that we're proud of
- A safety lesson you can walk into: step into the red, hear the chime, then sit in the seat and see why.
- The mast-strip finding: the long blind areas are not where we first assumed.
- One engine, checked two ways (LEAF in the preview, and unit tests with closed-form shadow checks), and shared with a browser demo.

## What we learned
- Writing done criteria before code kept the agentic build testable: every feature had a LEAF scenario before it was called done.
- Designing for glasses, less UI is more: one floor plane, a chime that plays once, and controls that dim when you look away.

## What's next for BlindZone
- Field-test on physical Spectacles around a parked forklift, with safety trainers.
- Two-eye (binocular) sight lines to tighten the thin-post strips.
- Anchor the zone to a real truck, and add more machine profiles (reach trucks, pallet jacks).
- A trainer mode that walks a new hire through each strip.

*Demo video: edited with Remotion. The narration is Gemini TTS, and the warehouse stills are Gemini-generated images (disclosed in the video). All Lens and web footage is real: screen recordings, plus one Lens Studio preview screenshot of the control card.*

---

## Built with (tags)
lens-studio, snap-spectacles, clad, lens-studio-mcp, leaf, spectacles-interaction-kit, spectacles-ui-kit, devpost-learn-skill-pack, claude-code, typescript, augmented-reality, three.js, vite, vitest

## "Try it out" links
1. PASTE DEMO LINK HERE (web demo)
2. https://github.com/mridulbansal4/Blindzone

## Image gallery (upload in this order, all 3:2)
`docs/submission/gallery/`: 01-thumbnail, 02-lens-studio, 03-walk-in, 04-strips, 05-drivers-eyes, 06-load, 07-engine, 08-built-with-clad, 09-evidence.
Project thumbnail (3:2): `docs/submission/gallery/01-thumbnail.png`

## Video demo link
PASTE YOUTUBE LINK HERE

## Code repository URL
https://github.com/mridulbansal4/Blindzone
(Make it public before the deadline. A private repo must instead be shared with testing@devpost.com and jholmes@devpost.com.)

## Explain how your project meets the main technology requirement
**Planned with the Devpost Learn skill pack.** We used the `plan-lens` skill to write and approve `devpost/design-brief.md`. It sets out the problem and the user, six done criteria (four core, two stretch) and the "when things show" rules. It was committed before any code (commit 3c034c5) and amended twice when the geometry disagreed (7f7f8c0, 5b9abce), both before the first code commit.

**Built with CLAD in Lens Studio.**
- **CLAD (the ls-clad plugin) in Claude Code** drove the Lens build. Skills used: `lens-studio-router`, `scene-construction` (scene objects, materials, wiring), `specs-build-ui` (the control card), `build-sfx` (the walk-in chime), `specs-leaf-install-packages`, `specs-leaf-write-scenarios` and `specs-leaf-run-in-preview` (tests).
- **Lens Studio 5.23.2** with the SPECS Base Template. The Lens runs in the Lens Studio preview with the SPECS 27 device profile.
- **Lens Studio MCP:** 153 calls during the build (tally in `docs/evidence/mcp-tool-calls.md`):
  - VirtualScene and scene-graphql to build and wire the scene;
  - ExecuteEditorCode and asset-graphql to fix packages;
  - RecompileTypeScript, PreviewPanel and MovePreviewCamera to check the preview;
  - run_leaf_scenario to run the tests.
- **Spectacles Interaction Kit and Spectacles UI Kit:** the pinch interaction, and the control card that dims until you look down at it.
- **LEAF 3.0.0:** seven scenarios: one per done criterion (six) plus one for the card-dimming rule. All pass in the preview (log in `docs/evidence/`).

---

## Survey (your own experience: these are suggestions based on what happened in the build; change any that don't match how you feel)
- **Ability to build a Lens for SPECS today:** I could build a Lens I'd show other people
- **Confidence deciding what makes good AR for glasses:** Somewhat confident
- **Building an AR app feels:** Doable with a lot of help
- **Most frustrating step:** Testing in the preview
- **Did AI cost affect what you did:** your call. If unsure: "I thought about it but changed nothing"
- **How likely to use SPECS and Lens Studio again:** Likely

**Where did you get stuck, or nearly quit?**
> Testing in the preview. The Lens Studio MCP preview-interaction tool (PreviewInteractTool) timed out on all three pinch attempts and, in the background, installed helper packages (AiPreviewAgentInteract) and LEAF 4.0.1. They all need InteractionKit 4, but the SPECS Base Template ships Spectacles Interaction Kit, so TypeScript compilation broke. We removed them through the MCP (asset-graphql and the Editor API), installed LEAF 3.0.0, which works with Spectacles Interaction Kit, and drove every interaction through LEAF instead. A smaller one: LEAF's test position moves the Lens logic but not the preview camera, so recording the demo needed separate camera moves.

**What would you tell another developer about building for SPECS? (optional)**
> Plan first with done criteria and write a LEAF scenario for each one; it keeps an agent-built Lens honest. Keep your core logic in plain TypeScript so you can unit-test it outside Lens Studio. Check LEAF and InteractionKit versions before installing anything. Design for an additive display: transparent backgrounds, one strong colour per meaning, and as little floating UI as possible.

**If Snap could fix one thing in CLAD or Lens Studio, what would it be?**
> Make package installs version-aware. The preview-interaction tool silently installed helper packages and LEAF 4.0.1 that require InteractionKit 4 into a project built on the SPECS template's Spectacles Interaction Kit, and compilation broke. CLAD or the MCP should check compatibility first, refuse an install that breaks the build, or offer the matching older version (LEAF 3.0.0 worked).
