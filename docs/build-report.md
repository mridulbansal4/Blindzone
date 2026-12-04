# BlindZone build report

Built with CLAD and the Lens Studio MCP, in Lens Studio 5.23.2. The Preview device is SPECS 27 and the main camera uses Device Tracking = World. The project stays on the older stack: `SpectaclesInteractionKit` + `SpectaclesUIKit`.

## LEAF results (Preview, Dec 5 2026)

Run log: [`docs/evidence/leaf-run-2026-12-05.log`](evidence/leaf-run-2026-12-05.log). Areas are inside the 12 m × 12 m zone (the strips behind the mast continue beyond it).

Each scenario lives in `Assets/Scripts/Tests/` and asserts on `BlindZoneController.getState()`. Card buttons are pressed through LEAF's SIK interactor on the real UI Kit buttons, so each test follows the same path as a pinch.

| Scenario | Criterion | Result | What it checked |
| --- | --- | --- | --- |
| DC1_ShowBlindArea | 1 | PASSED | Zone visible within 1 s of the press (computed in about 300 ms). Red in front of the mast and at the marked point. Floor-only (yellow) band beside and behind the machine. Red 18.1 m², yellow 7.0 m². |
| DC2_WalkInChime | 2 | PASSED | At the marked point the level is red, the label reads "Driver can't see you here · 3.2 m in front of the forks" and the chime plays once. Standing still does not chime again. Stepping out hides the label. |
| DC3_DriversEyes | 3 | PASSED | Eye point lands on the camera (0 cm error) with the forks along the view (0° error). The spot just stood on is red, so even a standing adult there is hidden. Pressing again returns the user to their spot. |
| DC4_Reset | 4 | PASSED | Zone hidden, out of the driver's seat, label hidden, user back on the start point (under 5 cm away). |
| DC5_Load | 5 (stretch) | PASSED | Load box on the forks. Red area 18.1 → 24.3 m², shown on the card. |
| DC6_Height | 6 (stretch) | PASSED | The UI Kit slider moved 175 → 205 cm changes the zone: yellow 10.5 → 5.5 m², red 18.1 → 17.3 m². |
| DC7_CardDims | "When things show" (card) | PASSED | Card dimmed to 0.35 while the gaze is level ahead. Fully lit (1.0) when the gaze is within 22° of it. Dims again when you look away. |

`SHOT_*` scenarios are not tests. They only put the Lens into a state for the screenshots in `docs/screens/`.

## Screenshots (`docs/screens/`)

1. `01-zone.png`: blind area on. Red strips fan out from the mast and overhead-guard posts, and a yellow band rings the machine.
2. `02-walk-in-label.png`: the real preview camera on the marked point, with the floor label shown.
3. `03-drivers-eyes.png`: the driver's eye point. The red strips on the floor run exactly behind the lift cylinder and the guard post.
4. `04-load-on-forks.png`: the pallet load blocks the forward view, and a red wedge opens up ahead.
5. `05-control-card.png`: the control card with live labels, the red m² before and after, and the height slider.
6. `06-card-lit.png`: looking down at the card, so it is fully lit. Looking level ahead it sits below the SPECS field of view at 35% opacity.

## How it maps to the code

- Everything relative to the forklift sits under `ForkliftRoot`. Its local frame is the engine frame scaled ×100, so engine metres are used as-is and this is the only place metres become centimetres.
- `ForkliftStandIn` re-applies every part's box from `forkliftParts()` on start. What you see is exactly what the ray caster tests against.
- `BlindZoneController`: `computeBlindGrid` writes 1 pixel per 10 cm cell into one 120×120 procedural texture (nearest filtering, alpha blend). The texture is drawn on a single quad 0.5 cm above the floor.
- `WalkInMonitor`: each frame it maps the camera into the forklift frame, then calls `levelAt`, `shouldChime` and `labelFor`. It runs the spatial, LowLatency chime and has the `setTestPosition` hook for LEAF.
- `ControlCard`: lazy follow, plus dimming. Every UI Kit visual and Text on the card fades to 35% unless the gaze is within 22° of the card (about a 0.2 s fade).
- `DriversEyes`: moves and turns `WorldRoot`, because a device-tracked camera can't be moved. Reset re-anchors the world so the user is back on the start point.

## Decisions made without the owner (overnight)

- **Floor height:** the SPECS Interactive Preview floor measured at y ≈ −100 cm, so the preview camera sits 1.0 m above its floor. `WorldRoot` is at y = −100. On real glasses the floor would need to come from the floor plane (World Query or tracking), which the brief puts out of scope.
- **Driver's eyes in Preview:** at a 1.9 m eye height the virtual floor drops about 90 cm below the preview's own opaque floor, which hides the forks and the zone. Press E to raise the preview camera about 90 cm first and the floors line up. That is how `03-drivers-eyes.png` was taken. The swap itself is exact (DC3).
- **Card position:** 55 cm ahead and 25 cm below eye level as briefed, plus a 12 cm offset to the left so the card never covers the floor straight ahead while you look down at it. Scaled to 0.7 (about 16 cm wide).
- **LEAF version:** LEAF 4.0.1 requires the new `InteractionKit` 4.x and broke compilation, so LEAF 3.0.0, the line that imports `SpectaclesInteractionKit`, is installed instead.

## Not built or faked

- The chime plays at the user's feet, not from "the nearest red edge".
- The SIK `PreviewInteractTool` (MCP hand simulation) timed out in this Lens Studio version. Interaction is verified through LEAF's SIK interactor instead.
- No mirrors and no edge arrows (both out of scope in the brief).
