import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { findSceneObjectByName } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/**
 * Done criterion 1: pinching Show blind area colours the floor within 1 s: red strips fan out
 * from the mast, and a yellow band rings the machine where only the floor is hidden.
 */
@component
export class DC1_ShowBlindArea extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    expect(k.state().zoneVisible).toBe(false)

    await k.press("Show button")
    await sleep(700) // the press helper already waited 300 ms: 1 s in total
    const s = k.state()
    k.log("DC1")
    expect(s.zoneVisible).toBe(true)
    expect(findSceneObjectByName("Blind area (floor)").enabled).toBe(true)
    expect(s.lastComputeMs < 1000).toBe(true)
    // Red strip ahead of the mast (directly in front of the forks, behind the carriage/cylinder).
    expect(k.ctl.levelAtLocal(0, 2.6)).toBe(3)
    // The marked point 3 m beyond the fork tips sits in a red mast strip.
    expect(k.ctl.levelAtLocal(s.markedPointX, s.markedPointZ)).toBe(3)
    // Yellow (floor-only) band beside and behind the machine.
    expect(k.ctl.levelAtLocal(0.9, 0)).toBe(1)
    expect(k.ctl.levelAtLocal(0, -1.6)).toBe(1)
    expect(s.redM2).toBeGreaterThan(10)
    expect(s.floorM2).toBeGreaterThan(3)

    await k.press("Show button")
    expect(k.state().zoneVisible).toBe(false)
  }
}
