import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/** Done criterion 4: pinching Reset hides the zone and returns you to the start point. */
@component
export class DC4_Reset extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    await k.press("Show button")
    await k.press("Driver eyes button")
    const mid = k.state()
    expect(mid.zoneVisible).toBe(true)
    expect(mid.driversEyes).toBe(true)
    // In the driver's seat the user is metres away from the start point.
    expect(mid.userFromStartCm).toBeGreaterThan(100)

    await k.press("Reset button")
    const s = k.state()
    k.log("DC4 after reset")
    expect(s.zoneVisible).toBe(false)
    expect(findSceneObjectByName("Blind area (floor)").enabled).toBe(false)
    expect(s.driversEyes).toBe(false)
    expect(s.labelVisible).toBe(false)
    expect(s.userFromStartCm < 5).toBe(true)
  }
}
