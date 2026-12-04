import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneTestKit } from "./BlindZoneTestKit"

/**
 * Brief, "When things show": the control card is always available, dimmed until the user looks
 * down toward it. (setTestGaze points the gaze; in Interactive Preview, right-drag to look down.)
 */
@component
export class DC7_CardDims extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const k = new BlindZoneTestKit()
    await k.clean()
    expect(k.card.getFadeableCount()).toBeGreaterThan(8)

    // Looking straight ahead (level gaze, same heading as the card): dimmed.
    const toCard = k.card.directionToCard()
    const ahead = new vec3(toCard.x, 0, toCard.z).normalize()
    k.card.setTestGaze(ahead)
    await sleep(800)
    let s = k.state()
    k.log("DC7 ahead")
    expect(s.cardLookedAt).toBe(false)
    expect(s.cardOpacity < 0.4).toBe(true)

    // Looking down at the card: lit.
    k.card.setTestGaze(toCard)
    await sleep(800)
    s = k.state()
    k.log("DC7 at card")
    expect(s.cardLookedAt).toBe(true)
    expect(s.cardOpacity).toBeGreaterThan(0.95)

    // Look away again: dims.
    k.card.setTestGaze(ahead)
    await sleep(800)
    expect(k.state().cardOpacity < 0.4).toBe(true)

    k.card.setTestGaze(null)
  }
}
