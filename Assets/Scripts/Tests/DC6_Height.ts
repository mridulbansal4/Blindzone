import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/** Stretch criterion 6: moving the driver-height slider from 175 cm to 205 cm visibly changes the coloured area. */
@component
export class DC6_Height extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    await k.press("Show button")

    // Move the card's UI Kit slider end to end (0 = 175 cm, 1 = 205 cm); this goes through the
    // same onValueChange path a pinch-drag does.
    const slider = k.card.heightSlider
    expect(slider !== undefined && slider !== null).toBe(true)
    slider.currentValue = 0
    await sleep(500)
    const low = k.state()
    slider.currentValue = 1
    await sleep(500)
    const high = k.state()
    print("[LEAF] DC6 175cm " + JSON.stringify(low) + " 205cm " + JSON.stringify(high))
    expect(low.eyeHeightCm).toBe(175)
    expect(high.eyeHeightCm).toBe(205)
    const changed = Math.abs(low.floorM2 - high.floorM2) + Math.abs(low.redM2 - high.redM2) + Math.abs(low.amberM2 - high.amberM2)
    expect(changed).toBeGreaterThan(1)
    await k.clean()
  }
}
