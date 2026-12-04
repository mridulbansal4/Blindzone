---
status: approved
---

# Design brief: BlindZone

<!-- Filled in by plan-lens from the learner's interview answers (prep notes of Nov 24, scope cut of Dec 5). Values the learner didn't choose are marked (default). -->

## The one spatial moment
Ravi, on his second day in a warehouse, walks past the front of a parked forklift. He steps into a red strip fanning out across the floor from the mast, and a soft chime plays: "Driver can't see you here · 3.1 m in front of the forks." He pinches **Driver's eyes** and is in the seat: the spot he just stood on is hidden behind the mast upright.

## Why it belongs on glasses
- Uses: **draws in the world** (the blind area is painted on the real floor around the real machine, at real size), **shares your view** (the Driver's eyes swap puts you at the driver's eye point), and **leaves your body free** (you learn it by walking it, hands free).
- Why it's better than the phone or laptop version: a phone shows a top-down diagram, and the worker still has to imagine it on the real machine. Glasses put the zone on the floor where your feet are, and let you stand in the driver's seat and see why it's there.

## Product or overlay
- Type: **overlay**: it responds to a real forklift parked in a real warehouse.
- What the real version would sense: the forklift's position and model, and the floor plane around it.
- Stand-in for the preview: a real-size forklift built from simple shapes and labelled `Forklift (stand-in)`, on a virtual warehouse floor with two pallet racks. The forklift is already "found" when the Lens starts; no recognition is faked beyond that.

## Where things live
- Where the user is looking during the main task: down at the floor 1–3 m ahead of them, and at the forklift as they walk around it.
- **Forklift (stand-in)**: on the floor about 3 m in front of the start point (default), facing left to right across the user's view (default). Real size of a 5,000 lb sit-down counterbalance truck: 229 cm from the counterweight to the fork face, 117 cm wide, mast 213 cm tall, overhead guard 211 cm tall, forks 107 cm long (default fork length).
- **Blind area**: painted flat on the floor, 0.5 cm above it, covering 8 m × 8 m centred on the forklift, in 10 cm cells. The three colours are NIOSH's three blind-area target heights: red = a point 1.5 m above the floor is hidden from the driver (a standing adult can't be seen); amber = 0.9 m is hidden (a crouching worker); dim yellow = only the floor is hidden (feet, dropped items, someone who has fallen); no colour = visible. Bright colours only, because the display is additive. The zone is computed by casting a ray from the driver's eye to every cell at each height, against the forklift's parts (counterweight, body, seat back, overhead-guard posts, mast uprights, lift cylinder, carriage, forks).
- **Floor label**: lies on the floor about 40 cm ahead of the user's feet, readable when looking down, text about 6 cm tall (default). Says "Driver can't see you here" (red), "Driver can't see you if you crouch" (amber) or "Driver can't see the floor here" (yellow), plus where you are relative to the machine, e.g. "3.1 m in front of the forks".
- **Control card**: small UI Kit card about 55 cm ahead of the user, 25 cm below eye level (default), facing the user. Three big buttons: **Show blind area**, **Driver's eyes**, **Reset**. Stretch: a driver-height slider.
- **Driver eye point**: 190 cm above the floor (default; parametric, slider range 175–205 cm), above the seat behind the mast.

## Hands and input
- Show blind area: pinch the button on the control card (toggles the zone on and off).
- Driver's eyes: pinch the button to swap to the driver's eye point; pinch it again ("Back to my spot") to return to where you stood.
- Reset: pinch to hide the zone and return to the start point.
- Stretch: pinch **Load on forks** to put a 1.2 m × 1.0 m pallet load (1.6 m tall overall, default) on the lowered forks; the zone recomputes. Stretch 2: drag the driver-height slider.
- Targets are big and highlight when aimed at.
- Voice: none.

## When things show
- Blind area: shows after **Show blind area** is pinched; hides when it's pinched again or on **Reset**.
- Floor label: shows only while the user is standing in a coloured cell; hides as soon as they step out.
- Chime: plays once each time the user steps into red or amber from a lower level, not continuously.
- Control card: always available, dimmed until the user looks down toward it (default).
- If something needs attention out of view: the chime is spatial and comes from the nearest red edge (default). Edge arrow: out of scope for this version.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Pinching **Show blind area** colours the floor within 1 s: red strips fan out from the mast uprights and overhead-guard posts, and a yellow band rings the machine where only the floor is hidden.
2. Walking (WASD) to a marked point about 3 m in front of the forks, inside a mast strip, plays the chime once and shows "Driver can't see you here" with the distance on the floor ahead of you; stepping back out hides the label.
3. Pinching **Driver's eyes** puts the view at the driver's eye point; the spot you just stood on is hidden behind the machine. Pinching again returns you to your spot.
4. Pinching **Reset** hides the zone and returns you to the start point.
5. (Stretch) Pinching **Load on forks** puts the pallet load on the forks and the red area ahead of the forklift grows, with a counter showing the red area in m² before and after. (US OSHA 1910.178(n)(6) requires driving with the load trailing when it blocks the forward view.)
6. (Stretch) Moving the driver-height slider from 175 cm to 205 cm visibly changes the coloured area.

## Out of scope
- Recognising a real forklift or a real floor (stand-in machine and floor).
- Moving machines and loads on raised forks.
- Saving anything between sessions; more than one person.
- Edge arrows.
- Mirrors (cut for time).
- Any claim that the clear area is "safe". BlindZone is a training aid, not a safety certification.

## Risks and open questions
- The zone is about 8 m wide, far wider than the glasses' 32° view. The design relies on the user looking down at their feet and on the floor label; how this feels on real glasses is unproven.
- One fixed driver eye point (default). Real drivers move their head; ISO 13564-1's test method uses a range of eye positions. Shown as a parametric default, not a measured truth.
- The computed zone is proven by unit tests against closed-form shadow geometry, not against a measured forklift. The forklift's part sizes beyond the published overall dimensions are defaults.
- Amended before any code (Dec 5): working through the geometry showed that a counterweight below the driver's eye can't hide a standing adult 3 m behind it, so the story moved to the mast strips, which are the real long blind areas on a counterbalance forklift. Mirror swapped for the load-on-forks stretch.
- Feel on real glasses (comfort walking around a real machine) is unproven.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
