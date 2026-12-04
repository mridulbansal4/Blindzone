import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/**
 * Not done-criteria tests: helpers that leave the Lens in a state for Preview screenshots
 * (docs/screens). Each presses the real card buttons and returns without cleaning up.
 */
@component
export class SHOT_Zone extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    await k.press("Show button")
  }
}
