import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/** Screenshot helper: zone on, then swap to the driver's eyes from wherever the camera stands. */
@component
export class SHOT_DriversEyes extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    await k.press("Show button")
    await k.press("Driver eyes button")
  }
}
