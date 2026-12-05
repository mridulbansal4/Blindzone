# Fix log: what was done with the review

This is the outcome of the war-council action list ([`03-war-council-verdict.md`](03-war-council-verdict.md)), finding by finding. Verification after the fixes:
- `npm test`: 37/37 passing
- web build: clean
- all 7 LEAF scenarios re-run in the Lens Studio preview: RUNS → PASSED ([log](../evidence/leaf-run-2026-12-05.log))

| ID | Outcome | Where |
|---|---|---|
| F1 OSHA paragraph | **Fixed.** (n)(4) in the README, video script and web. The frozen design brief keeps (n)(6), with an erratum in the README. | README "Errata", `docs/video-script.md`, `web/index.html` |
| F2 grid-bounded red m² | **Fixed (wording).** Every figure says "inside the 12 m × 12 m zone"; the README and the card code note that the strips continue beyond it. | README, build report, web, video script, `BlindZoneController.refreshCard` |
| F3 NIOSH method | **Fixed.** Manual method = seated driver + surveyed grid; lamp shadows = ISO 5006 / 13564-1 lab method. | README "The problem", `tests/blindGrid.closedForm.test.ts` |
| F4 single eye | **Disclosed.** Thin-post strips are labelled an upper bound. Engine change deferred (post-deadline). | README "Honest limits", web footer |
| F5 LEAF evidence | **Fixed.** Run log committed and linked. | `docs/evidence/leaf-run-2026-12-05.log` |
| F6 slider recompute | **Fixed.** The recompute runs once the slider rests for 0.2 s. | `ControlCard.setHeightCm` |
| F7 stale card status | **Fixed.** Cleared on Reset and on height change; before → after only while the load is on. | `BlindZoneController` |
| F8 LFS | **Fixed (docs).** Remote verified to hold all 12 LFS objects; README says to install Git LFS first. | README "Run it" |
| F9 clutter | **Fixed.** Three vendored plan-lens copies, `.serena/` and `jsconfig.json` untracked and ignored; `AiPreviewAgent Handler` removed from the scene; `Bitmoji 3D` kept (LEAF dependency). | `.gitignore`, `Assets/Scene.scene` |
| F10 licence / notices | **Notices added; licence left to the owner.** | `THIRD_PARTY_NOTICES.md` |
| F11 BLS framing | **Fixed.** "2011–2017"; "pedestrians" and "thousands" removed; video line re-worded. | README, web, video script |
| F12 0.9 m meaning | **Fixed.** Labelled as our reading; NIOSH's reference noted. | README |
| F13 web accessibility | **Fixed.** Landing is `inert` while the demo is open; focus moves in and back; the live region is written only on change. | `web/src/main.ts` |
| F14 reduced motion | **Fixed.** Pulse, bob and blink freeze. | `web/src/world.ts` |
| F15 re-chime | **Kept as intended.** Returning to a red spot chimes again. | — |
| F16 start pose | Deferred. | — |
| F17 `textureSize` | **Fixed.** Input removed; texture size comes from the grid. | `BlindZoneController` |
| F18 `whereRelative` near the forks | Deferred. | — |
| F19 weak tests | **Fixed:** cell-by-cell monotonicity and level-count test; DC5 asserts clear → red. Deferred: DC1 latency, DC3 ray check. | `tests/forklift.test.ts`, `DC5_Load.ts` |
| F20 vite-node | **Fixed.** Declared; `npm run zone`. | `package.json` |
| F21 vite advisory | **Bumped to 5.4.21.** One moderate dev-server-only advisory remains; fixing it needs a major version (vite ≥ 6.4.4). Left as is. | `web/package.json` |
| F22 extra grids | **Fixed.** Cached by (eye height, load). | `web/src/main.ts` |
| F23 racks | **Fixed.** "Racks are scenery" in the README and web. | README, `web/index.html` |
| F24 brand names | **Fixed.** Removed from the web README and CSS. | `web/` |
| F25 attribution file | **Fixed.** The script says where it lives. | `docs/video-script.md` |
| F26 comment | **Fixed.** | `core/blindGrid.ts` |
| F27 `gridDims` rounding | Deferred (the default grid divides exactly). | — |
| F28 slider constants / sync | **Fixed.** Uses `FORKLIFT` constants; the test kit resets the slider. | `ControlCard.ts`, `BlindZoneTestKit.ts` |
| F29 eye vs roof | Deferred. | — |
| F30 nits | **Fixed:** 3.1 → 3.2 m example (README), test comment, dead rack branch. | various |
| F31 repo rename | **Owner's decision.** | — |
| M1 floor height | **Disclosed.** | README "Honest limits" |
| M2 LEAF ships in the Lens | **Disclosed.** | README "Honest limits" |
| M3 brief vs README | **Errata section.** | README |
| (new) CI | **Added.** Engine tests and the web build run on every push. | `.github/workflows/ci.yml` |

## Owner actions (not done on the owner's behalf)

1. ~~Choose a licence and add `LICENSE`.~~ Done: MIT for the project's own work (`LICENSE`).
2. Decide whether to rename the GitHub repo from `Blindzone` to `BlindZone`.
3. Make the repo public for submission (the hackathon requires it).
