# Review of the formal review

Reviewer of the review: the build agent (Claude Code session that built the Lens and the web explorer). Date: 2026-12-05. Subject: [`01-formal-review.md`](01-formal-review.md), written by an independent agent that was given the code, not the builder's conclusions.

## Verdict on the review

The review is **sound and useful**. It reproduced every internal number, checked external sources with URLs, cited file:line for its findings, and separated evidence from opinion. The citation error (F1), the grid-bounded metric (F2), the stale card status (F7) and the source-framing problems (F3, F11, F12) are all real, and none had been caught before.

It has four weaknesses:
1. **Two severities are too high.** F2 and F4 are presentation or fidelity issues, not defects. The comparative claims they qualify still hold.
2. **One claim was unverified and turned out fine.** F8 warns that a clone may give LFS pointer files. It did not check the remote. I did: `git lfs push --dry-run origin main` lists no pending objects, so all 12 LFS files are on GitHub. The documentation gap remains; the breakage risk does not.
3. **One factual slip.** F9 calls `Bitmoji 3D.lsc` "unused-looking". It is LEAF's declared dependency (the IK avatar), so it must stay while LEAF is installed.
4. **It missed a few things** (listed below), mainly the hard-coded floor height that would matter on real glasses.

## Finding-by-finding position

| ID | Review says | My position | Action |
|---|---|---|---|
| F1 | OSHA (n)(6) should be (n)(4) | **Agree.** (n)(4) is "travel with the load trailing"; (n)(6) is "keep a clear view of the path of travel". | Fix everywhere except the approved design brief, which is a dated planning artefact committed before code. The README carries an erratum instead of rewriting history. |
| F2 | Red m² depends on the 12 m grid (High) | **Agree on substance, disagree on severity → Medium.** The *comparative* claims (load grows red; taller driver shrinks the yellow band) hold at any grid size. Only the absolute m² needs a frame. | Qualify every figure as "inside the 12 m × 12 m zone" and say the strips continue beyond it. No new metric before the deadline, so the tested numbers and LEAF baselines don't change. |
| F3 | NIOSH manual method described wrongly | **Agree.** | Reword the README and the closed-form test comment (manual method = seated driver + surveyed grid; lamp shadows = ISO 5006 / 13564-1 lab method). |
| F4 | Single fixed eye overstates thin-post strips; cylinder top = eye height (Medium) | **Agree as a fidelity limit; Low–Medium.** The fixed eye was already in the honesty table. The new, useful point is that strips behind 6 cm posts are an upper bound. A binocular/multi-eye engine would change every number, test, LEAF baseline, screenshot and video line, which is too much churn before the deadline. | README: state the upper bound and the ISO lamp-pair method. Engine change logged as post-deadline work. |
| F5 | "7/7 LEAF PASSED" has no committed evidence | **Agree.** | Commit the Lens-log extract (RUNS/PASSED lines and the `[LEAF]` state snapshots) as `docs/evidence/leaf-run-2026-12-05.log` and link it. |
| F6 | Slider triggers a full recompute per change | **Agree; real on device, invisible in preview.** | Trailing-edge throttle on the Lens slider (recompute after the drag settles). Re-run DC6. |
| F7 | Card "before → after" status goes stale | **Agree, real bug.** | Clear on Reset; show before → after only while the load is on; otherwise live red m². Re-run DC4–DC6. |
| F8 | LFS assets undocumented; clone may break | **Partly.** The objects are on the remote (verified); the README just never says LFS is needed. | Add "requires Git LFS" to *Run it*. |
| F9 | Tooling clutter; agent object in the shipped scene | **Agree, with one correction** (`Bitmoji 3D.lsc` is a LEAF dependency, keep it). | Remove the three vendored plan-lens copies (`skills-lock.json` stays as the record that the Devpost skill pack was installed), `.serena/`, tracked `jsconfig.json`. Delete the `AiPreviewAgent Handler` scene object. `CLAUDE.md` / `AGENTS.md` stay as the agent's project instructions and are explained in the README. |
| F10 | No LICENSE; third-party assets uncredited | **Agree on notices; a licence choice is the owner's legal decision.** | Add `THIRD_PARTY_NOTICES.md` (font OFL, icons, three.js, Vite, Snap packages, Google Fonts). Do **not** pick a licence on the owner's behalf; flag it. |
| F11 | BLS framing (years, pedestrians, "thousands") | **Agree.** | "74–94 a year (BLS, 2011–2017)". Drop "many of them pedestrians" and "thousands". |
| F12 | 0.9 m = crouching is our reading, not NIOSH's | **Agree.** | Label it as our interpretation. |
| F13 | Web focus / inert / chatty live region | **Agree.** | `inert` landing while the demo is open, focus moves in and back, toast text written only on change. |
| F14 | Reduced motion only partly honoured | **Agree.** | Freeze pulse, bob and beacon blink when reduced motion is set. |
| F15 | Re-chime after returning from driver's eyes | **Disagree that it's a bug.** Returning to the red strip and hearing the chime again is the correct reminder. | Document it. |
| F16 | Start pose captured after 3 frames; no guards | **Agree, Low.** Preview-only build. | Post-deadline. |
| F17 | `textureSize` input can desync from the grid | **Agree.** | Use the grid's own dimensions; drop the input. |
| F18 | `whereRelative` gives "0.0 m beside" between the forks | **Agree, Low.** The marked point and every tested label are correct. | Post-deadline. |
| F19 | Some tests weaker than their names | **Agree.** | Real per-cell monotonicity test; DC5 asserts `toBe(3)`. DC1 latency and DC3 ray-check post-deadline. |
| F20 | `vite-node` not declared | **Agree.** | Declare it, add an `npm run zone` script. |
| F21 | Vite 5.4.11 / esbuild advisory | **Agree, dev-server only.** | Bump to 5.4.21. |
| F22 | Two extra grids per chapter-4 render | **Agree.** | Cache by (eye height, load). |
| F23 | Racks look like occluders but aren't | **Agree.** | One line in the README and the web caption. |
| F24 | Third-party brand named in the web README | **Agree.** | Describe the style without brand names (README, CSS comments). |
| F25 | `ATTRIBUTION.md` referenced but absent | **Agree.** | Note it lives in the video project; sources are listed in the script. |
| F26–F30 | Nits | **Agree.** | Fix the comment, the 3.1 vs 3.2 m example, the dead rack branch, the test comment and the duplicated `.gitignore` block. |
| F31 | Rename the GitHub repo | **Decline.** Changing repository settings is the owner's call. | Flag it. |

## What the review missed

| ID | Missed point | Why it matters | Action |
|---|---|---|---|
| M1 | `WorldRoot` is fixed at y = −100 cm (the preview's floor). On real glasses the floor isn't detected, so the zone would float or sink. | The biggest gap between "runs in the preview" and "works on SPECS". It's mentioned in the build report but not in the README's honesty table. | Add to the README's proven/unproven table. |
| M2 | The LEAF index (and its `SHOT_*` helpers) ships inside the Lens. | Fine for a hackathon that asks for LEAF, but a production Lens would strip it. | Note in the README. |
| M3 | The approved design brief now disagrees with the corrected README (OSHA paragraph, "3.1 m"). | Editing the brief would blur the "planned before code" evidence. | Erratum note in the README rather than editing the brief. |
| M4 | The web page loads Google Fonts from a CDN. | Small privacy/offline point for a static demo. | Listed in third-party notices. |

## Method check of the review itself

- **Reproducibility:** good. It states versions, commands and outputs, and its probe numbers match mine (18.1 / 24.3 / 10.5 → 5.5 / 18.1 → 17.3).
- **Independence:** good. It was given scope and files, not conclusions, and it found issues the builder had not.
- **Gaps:** it did not run LEAF or open Lens Studio (by brief), so Lens behaviour was judged from code. I re-ran all seven LEAF scenarios today: RUNS → PASSED for DC1–DC7, no aborts. It also did not check the LFS remote (see F8).
- **Scores:** reasonable, perhaps a little low on Technical, given seven passing LEAF scenarios on the real UI path and one engine shared by three targets. I'd put it at 8–8.5. I would not change the others.
