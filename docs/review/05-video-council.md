# War-room council: demo video and logo approval

**Decision: APPROVED.** All benches approve unanimously and the Supreme Pantheon sealed it 11 of 11, with no vetoes. Final cut: `video/out/BlindZone-demo.mp4`, a copy of `film-v6-master` (2:34.6, 1080p30, −14.1 LUFS, true peak −1.3 dBFS). Captions: `video/public/BlindZone-demo.en.srt`. Logo: `docs/brand/`. 2026-12-05.

**Expected scores (Pantheon):**

| Design | Technical | Innovation | Presentation |
|---|---|---|---|
| 8.5 | 8.5 | 8.0 | 8.5 |

## The bar it was judged against
The [Official Rules](https://learn-specs.devpost.com/rules) were read in a browser on 2026-12-05.

- **Stage One is pass/fail.** The video is under 3 minutes and "must include a screen recording of the Project running in the Lens Studio preview". It must not contain third-party trademarks or unlicensed music.
- **Stage Two** weighs Design, Technical Implementation (CLAD, Lens Studio, Lens Studio MCP), Innovation and Presentation equally.

## Council
| Bench | Seats (method) | Round 1 (v4) | Final (v6) |
|---|---|---|---|
| Blue | Design judge; presentation coach (Duarte); Spectacles DevRel; craft (Ive) | 2 approve, 2 block | 4/4 approve (8.5 each) |
| Red | Technical skeptic (LeCun); rules and honesty (Saul); clarity (Norman); bored judge (Taleb) | 4 block, with legal and technical vetoes | 4/4 approve (7.5 / 9 / 7.5 / 7); vetoes lifted |
| Domain and brand | EHS trainer (OSHA 1910.178); brand designer; accessibility | 1 approve, 2 block | 3/3 approve (9 / 9 / 8) |
| Supreme Pantheon | Krishna (chair) and 10 seats | — | APPROVED and sealed |

Every bench approved the logo.

## What the council changed
| Finding | Fix |
|---|---|
| The video showed only Lens Studio stills, while the rules require a screen recording of the preview | The owner allowed screen capture. The Lens running in Lens Studio 5.23.2 was recorded on 2026-12-05: the zone overview, a real WASD walk onto the marked spot (floor label plus chime), driver's eyes, and the load. The full editor window is held about 3 s. |
| CLAD and Lens Studio MCP were claimed but not shown | An s12 card shows 153 Lens Studio MCP calls and 8 CLAD skills, counted per unique call up to the last build commit ([`docs/evidence/mcp-tool-calls.md`](../evidence/mcp-tool-calls.md)). |
| "around the real machine" overstated the build | Re-voiced: "around a full-size forklift". |
| "37 unit tests … against closed-form shadows" | Re-voiced: "37 unit tests check the engine, including closed-form shadow checks". |
| The OSHA rule is conditional | "When a load blocks the view, OSHA says: travel with it trailing", matching 1910.178(n)(4). |
| The training-aid framing was missing | s15: "Meant for training around a parked forklift." |
| The single-eye caveat was missing, then unreadable | An s07 dark pill: "One fixed eye point: strips behind thin guard posts are an upper bound". |
| The clipped floor label and unreadable Lens shots | The exact label is quoted, and pins mark "mast", "your spot is behind it" and "pallet load on the forks". |
| There were no captions | An accurate SRT with OSHA, NIOSH, CLAD, LEAF, MCP and the numerals spelled out. |
| ATTRIBUTION was incomplete | It now lists the screen recordings, how they were made, and the fonts. |

## Residual risks (accepted)
- The Lens first appears at 0:37, after the problem and why it matters.
- The "pinch" moments in the Lens recordings were pressed by LEAF through the card's real handlers. ATTRIBUTION says so; say it once in the Devpost text too.
- The Preview panel crops the floor label's left edge. This is noted on screen.
- Mixkit music may get a Content ID claim. Dispute it with the Mixkit licence.
- The feel on real glasses is unproven, and the video says so.

## Owner's pre-submission checklist (deadline Mon 7 Dec 2026, 5 pm ET)
1. ~~Add a `LICENSE` covering your own code, and update `THIRD_PARTY_NOTICES.md`.~~ Done: MIT (`LICENSE`).
2. Make the repo public, then check the end-card URL while logged out.
3. Do a fresh-clone check: open `BlindZone.esproj` in Lens Studio 5.23.2 and confirm the zone and the card work in the SPECS 27 Preview.
4. Upload `video/out/BlindZone-demo.mp4` to YouTube as **Public**.
   - Answer the altered-content question "yes": the AI stills and the TTS voice.
   - Put the repo link and the Mixkit credit in the description, and use the lockup as the thumbnail.
5. Attach `video/public/BlindZone-demo.en.srt` as English captions, then spot-check 0:10, 1:07 and 2:10.
6. On Devpost:
   - Add the YouTube and repo links.
   - Under "built with", list Lens Studio 5.23.2, CLAD, the Lens Studio MCP, SIK, UI Kit and LEAF.
   - Link the MCP tally and the LEAF log, and include the honest-limits line.
   - Submit early.
7. Don't edit the video again: a re-render would break the caption timings and this audit.

The full bench transcripts are kept locally in the council workspace (`~/war-room/blindzone-video/war-room/`).
