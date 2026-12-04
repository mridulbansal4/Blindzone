import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/**
 * Stretch criterion 5: pinching Load on forks puts the pallet load on the forks and the red area
 * ahead of the forklift grows, with the red m² before and after shown on the card.
 */
@component
export class DC5_Load extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    await k.press("Show button")
    const red0 = k.state().redM2
    // A point 2 m beyond the load, outside the unloaded mast strips, becomes red.
    const probeBefore = k.ctl.levelAtLocal(0.6, 4.0)

    await k.press("Load button")
    const s = k.state()
    k.log("DC5 loaded")
    expect(s.loadOn).toBe(true)
    expect(findSceneObjectByName("palletLoad").enabled).toBe(true)
    expect(s.redBeforeM2).toBeCloseTo(red0, 1)
    expect(s.redAfterM2).toBeGreaterThan(s.redBeforeM2 + 3)
    expect(s.redM2).toBeCloseTo(s.redAfterM2, 1)
    // That point is clear without the load and red with it.
    expect(probeBefore).toBe(0)
    expect(k.ctl.levelAtLocal(0.6, 4.0)).toBe(3)

    await k.press("Load button")
    expect(k.state().loadOn).toBe(false)
    expect(k.state().redM2).toBeCloseTo(red0, 1)
    await k.clean()
  }
}
