import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/**
 * Done criterion 3: pinching Driver's eyes puts the view at the driver's eye point; the spot you
 * just stood on is hidden behind the machine. Pinching again returns you to your spot.
 */
@component
export class DC3_DriversEyes extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    await k.press("Show button")
    const m = k.ctl.getMarkedPoint()
    k.ctl.setTestPosition({ x: m.x, z: m.z })
    await sleep(300)
    const before = k.state()
    expect(before.driversEyes).toBe(false)
    expect(before.eyeErrorCm).toBeGreaterThan(100)

    await k.press("Driver eyes button")
    const s = k.state()
    k.log("DC3 in seat")
    expect(s.driversEyes).toBe(true)
    // The camera is at the driver's eye point, facing along the forks.
    expect(s.eyeErrorCm < 1).toBe(true)
    expect(s.forkHeadingErrorDeg < 1).toBe(true)
    // The spot the user stood on is red: hidden from this eye point even for a standing adult.
    expect(s.spotLevel).toBe(3)

    await k.press("Driver eyes button")
    const back = k.state()
    expect(back.driversEyes).toBe(false)
    expect(back.eyeErrorCm).toBeCloseTo(before.eyeErrorCm, 0)

    await k.clean()
  }
}
