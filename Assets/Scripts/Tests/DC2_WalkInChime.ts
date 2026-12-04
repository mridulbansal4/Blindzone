import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/**
 * Done criterion 2: walking to the marked point ~3 m in front of the forks, inside a mast strip,
 * plays the chime once and shows "Driver can't see you here" with the distance on the floor ahead;
 * stepping back out hides the label. (setTestPosition stands the user at a forklift-local point;
 * the walk itself is WASD in Interactive Preview.)
 */
@component
export class DC2_WalkInChime extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    await k.press("Show button")
    expect(k.state().zoneVisible).toBe(true)

    // Start somewhere clear.
    k.ctl.setTestPosition({ x: -4.5, z: 0 })
    await sleep(200)
    expect(k.state().level).toBe(0)
    expect(k.state().labelVisible).toBe(false)
    const chimes0 = k.state().chimeCount

    // Step onto the marked point.
    const m = k.ctl.getMarkedPoint()
    k.ctl.setTestPosition({ x: m.x, z: m.z })
    await sleep(500)
    let s = k.state()
    k.log("DC2 on marked point")
    expect(s.level).toBe(3)
    expect(s.labelVisible).toBe(true)
    expect(s.labelText.includes("Driver can't see you here")).toBe(true)
    expect(s.labelText.includes("m in front of the forks")).toBe(true)
    expect(findSceneObjectByName("Floor label").enabled).toBe(true)
    expect(s.chimeCount).toBe(chimes0 + 1)

    // Standing still does not chime again.
    await sleep(800)
    expect(k.state().chimeCount).toBe(chimes0 + 1)

    // Step back out (1.5 m toward the forklift: clear floor).
    k.ctl.setTestPosition({ x: m.x, z: m.z - 1.5 })
    await sleep(300)
    s = k.state()
    expect(s.level).toBe(0)
    expect(s.labelVisible).toBe(false)
    expect(findSceneObjectByName("Floor label").enabled).toBe(false)
    expect(s.chimeCount).toBe(chimes0 + 1)

    await k.clean()
  }
}
