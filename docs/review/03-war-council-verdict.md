# BlindZone repo review: War Room Council verdict

> **Executive verdict.** BlindZone ships. The engine, the Lens and the tests hold up. Every internal number reproduces, and all seven LEAF scenarios pass on the real UI path. The risk is in the words around the work, not the work. One regulation is cited to the wrong paragraph, three external claims say more than their sources do, a headline figure needs its frame stated, and there is one real UI bug (stale card status).
>
> **Before the deadline:** fix the claims, fix the bug, commit the evidence, clean the repo. **After the deadline:** the multi-eye engine (a fidelity upgrade that re-baselines every number).
>
> **Expected scores once the pre-deadline list is done:** Design 8, Technical 8.5, Innovation 7.5, Presentation 8.

## How this council was run (and how it deviates from the full protocol)

This is a **Mode B** run on a narrow question: settle two reviews of one repository. It follows the skill's structure: problem decomposition, Blue-vs-Red clashes by seat role, the standing vetoes, and a Supreme Pantheon ruling. It deviates in three places, on purpose:
- **No multi-platform social scraping.** Reddit, Instagram, X and LinkedIn opinion has no bearing on whether a code finding is right. The evidence base is the repository, the two reviews, and the primary sources they cite (osha.gov, bls.gov, cdc.gov/niosh, iso.org).
- **No roster approval step.** The owner was asleep and had asked not to be asked anything. The roster is the skill's standing core seats whose jurisdiction applies, plus run-specific seats defined by role.
- **Seats are thinking methods, not quotes.** As in the roster file, a seat name stands for a way of judging (e.g. "Munger: invert, what kills this?"). No statement here is attributed to a real person.

Evidence used: [`01-formal-review.md`](01-formal-review.md) (independent, 31 findings), [`02-review-of-review.md`](02-review-of-review.md) (builder's response), plus the builder's same-day checks: all seven LEAF scenarios re-run (RUNS → PASSED, no aborts), `npm test` 37/37, web build clean, `git lfs push --dry-run` showing no pending objects.

# Part 1: The questions

1. Final verdict and scores per Devpost criterion.
2. What to fix before Mon Dec 7, 5 pm EST, and what after.
3. Who is right where the reviews disagree: F2 and F4 severity, F15, F10 licence, F31 repo rename.
4. What makes the repo look like a professional project.

**Primary sources behind the contested facts:**
- OSHA 29 CFR 1910.178: paragraph (n)(4) is "travel with the load trailing" when the load obstructs the forward view; (n)(6) is "look in the direction of, and keep a clear view of the path of travel". https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.178
- BLS: 87, 93, 90, 85, 94, 91 and 74 forklift deaths in 2011–2017. https://www.bls.gov/iif/factsheets/fatal-occupational-injuries-forklifts-2017-chart1-data.htm
- NIOSH blind-area diagrams: three target heights; the manual method uses a seated driver and a surveyed grid. https://www.cdc.gov/niosh/motor-vehicle/constructionequipmentvisibilitydiagram/
- ISO 13564-1: lamp positions represent a range of operator eye positions. https://www.iso.org/standard/51092.html

# Part 2: The clashes

| Question | Blue seat (build and defend) | Red seat (attack) | Synthesis |
|---|---|---|---|
| **Technical reality** (Karpathy ↔ LeCun) | One engine shared by the Lens, the web and the tests is the strongest technical story in the entry. Closed-form tests prove the caster. | A single cyclopean eye is a known simplification. ISO models head movement with lamp pairs 75 mm apart. Strips behind 6 cm posts are an upper bound, and the lift cylinder sitting exactly at eye height is a knife-edge. | **Both right.** The engine is correct for its stated model. Say plainly that the model makes thin-post strips an upper bound. Changing the model now would re-baseline every number, test, LEAF assertion, screenshot and video line two days before the deadline. |
| **Pre-mortem** (Munger ↔ Taleb) | What kills this entry with judges? A judge who knows OSHA spots (n)(6). A judge who reads "many pedestrians" and checks BLS. | What's the fat-tail ruin? A judge clones the repo and the Lens won't open (LFS); or a judge sees "7/7 PASSED" with no evidence and discounts everything. | The LFS objects are verified on the remote, so the ruin case is removed. **Document LFS** and **commit the LEAF log.** Fix every claim that over-reaches its source; credibility is the asset. |
| **Legal and compliance** (Harvey Specter / R.S. Sharma ↔ Saul Goodman / Amitabh Kant) | Credit the third-party assets. The OFL font notice must travel with the font. | Picking a licence for someone else's code is a legal act. Renaming a GitHub repo breaks links the owner may already have shared. | **Notices: yes, now. Licence and rename: the owner's decision.** List them as owner actions; don't do them on the owner's behalf. |
| **Human-centred design** (Jony Ive ↔ Don Norman) | The card dims until you look at it, the demo has one control, and the label reads on the floor. | The re-chime after leaving the driver's seat: bug or affordance? The stale "before → after" card status is a broken signifier. | **Re-chime is right.** You're back in the strip, so the reminder is correct; document it. **Stale status is a real bug;** fix it. |
| **Metric honesty** (Jane ↔ Sherlock) | "18.1 → 24.3 m²" is a crisp, memorable delta. | The red wedges never end, so the m² is a property of the 12 m window, not of the forklift. | **Keep the delta, state the frame:** "inside the 12 m × 12 m zone; the strips continue beyond it." The comparative claim (the load grows red) holds at every grid size. |

Standing vetoes after synthesis: **Technical reality**, none outstanding (the claim is reframed, not withdrawn). **Fragility**, cleared once LFS is documented and the LEAF evidence is committed. **Legal**, cleared once notices are added and the licence is left to the owner. **Human/systemic**, the training-aid disclaimer ("it never says a spot is safe") stays prominent on every surface.

# Part 3: Supreme Pantheon ruling (chair: Krishna)

- **On F2 (severity):** Medium, not High. The builder is right on severity; the reviewer is right that the frame must be stated. *Wording fix now.*
- **On F4 (severity):** Medium as a fidelity limit, and it matters to the story's honesty. The reviewer is right that it's material; the builder is right that an engine change before the deadline is reckless. *Disclose now; engine after.*
- **On F15:** the builder is right. *Document the re-chime as intended.*
- **On F10:** split. *Third-party notices now; licence is the owner's decision* (until one is added, a public repo is "all rights reserved", which still lets judges read and run it).
- **On F31:** *the owner's decision.* Repository settings were explicitly out of bounds for the build agent.

The Pantheon's principle for the final 48 hours (the Chanakya and Gita lens): **guard credibility, not scope.** Do the duty in front of you, the correctness of claims and evidence, and don't start a new campaign (the engine rewrite) on the eve of judgment.

# Part 4: The action list

## Before the deadline (in order)

| # | Fix | Findings |
|---|---|---|
| 1 | OSHA (n)(6) → (n)(4) everywhere except the approved brief; add an erratum note in the README | F1, M3 |
| 2 | State the 12 m × 12 m frame on every red-m² figure; say the strips continue | F2 |
| 3 | BLS years and no unsupported "pedestrians" or "thousands"; correct the NIOSH manual-method description; label 0.9 m = crouching as our reading; add the single-eye upper-bound note | F3, F11, F12, F4 |
| 4 | Fix the card status (cleared on Reset; before → after only while the load is on) | F7 |
| 5 | Throttle the Lens height recompute to the end of a drag | F6 |
| 6 | Drop the `textureSize` input (use the grid's own size) | F17 |
| 7 | Stronger tests: real per-cell monotonicity; DC5 `toBe(3)` | F19 |
| 8 | Commit the LEAF run log as evidence and link it | F5 |
| 9 | Remove tooling clutter (three plan-lens copies, `.serena/`, tracked `jsconfig.json`) and the agent object in the shipped scene; keep `Bitmoji 3D` (a LEAF dependency) | F9 |
| 10 | `THIRD_PARTY_NOTICES.md`; README notes on LFS, racks as scenery, the hard-coded floor height, and LEAF shipping in the Lens | F10, F8, F23, M1, M2 |
| 11 | Web: `inert` landing and focus handling, a quiet live region, full reduced motion, cached chapter numbers, no brand names; bump vite to 5.4.21 | F13, F14, F22, F24, F21 |
| 12 | `vite-node` declared plus an `npm run zone` script; video-script attribution note; nits (comment, 3.1 vs 3.2 m example, dead rack branch, test comment, `.gitignore` duplicate) | F20, F25, F26, F30 |
| 13 | Re-run all LEAF scenarios, `npm test`, the web build; commit and push | — |

## After the deadline

- Multi-eye or head-movement visibility (hidden only if hidden from every eye in a ±37.5 mm set); move the lift-cylinder top off the eye height; re-baseline numbers, tests and LEAF assertions. (F4)
- Start-pose capture on valid tracking; null guards. (F16)
- `whereRelative` measured to the real footprint boxes. (F18)
- DC1 press-to-visible latency; DC3 ray check in the swapped world. (F19)
- Owner actions: choose a LICENSE; decide on renaming the GitHub repo to `BlindZone`. (F10, F31)

# Part 5: What makes it look professional

1. **A clean root:** README, THIRD_PARTY_NOTICES, `docs/`, `web/`, `tests/`, `scripts/`, `devpost/`, the Lens project files. No vendored agent tooling apart from the agent's project instructions, which the README explains.
2. **A README that reads like a product page and a lab notebook:** what it is, screenshots, how to run (including LFS), how it works, evidence with links to logs, honest limits, sources, project structure.
3. **Evidence over adjectives:** every number links to the script or log that produces it.
4. **Continuous verification:** a CI workflow that runs the engine tests and builds the web demo on every push (if the token allows pushing workflows).
5. **One name everywhere:** BlindZone (project file, Lens name, README, web). Only the local folder and the GitHub slug are left to the owner.

# Part 6: Council roster (active seats)

| Role in this run | Blue (build and defend) | Red (attack) |
|---|---|---|
| Technical reality | Karpathy method: ship the pragmatic pipeline | LeCun method: demand physical grounding |
| Pre-mortem | Munger method: inversion | Taleb method: fat tails and ruin |
| Legal and compliance | Specter / Sharma method | Goodman / Kant method |
| Human-centred design | Ive method: craft and simplicity | Norman method: affordances and signifiers |
| Synthesis | Patrick Jane: motive | Sherlock Holmes: forensic evidence |
| Run-specific: safety regulator | OSHA / NIOSH reading | Plaintiff-side expert reading |
| Run-specific: hackathon judge | Design-first judge | Technical-implementation judge |
| Run-specific: Lens engineer | Lens Studio / SIK practitioner | Device-performance sceptic |
| Run-specific: open-source maintainer | Repo hygiene | Licence pedant |
| Run-specific: warehouse trainer | Frontline safety trainer | Sceptical new-hire user |
| Run-specific: data integrity | Numbers reproducer | Metric-framing auditor |
| Supreme Pantheon | Krishna (chair), Brahma, Vishnu, Shiva, Indra, Chanakya, Alexander, Athena, Thoth, Odin, Quetzalcoatl | — |
