import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import { findInteractablesByName } from "Leaf.lspkg/Interactors/InteractableUtils"
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils"
import { BlindZoneController, BlindZoneState } from "../BlindZoneController"
import { ControlCard } from "../ControlCard"

/** Shared helpers for the BlindZone done-criteria scenarios. */
export class BlindZoneTestKit {
  readonly ctl: BlindZoneController
  readonly card: ControlCard
  private interactor = new DefaultLeafInteractor()

  constructor() {
    const hub = findSceneObjectByName("BlindZone")
    if (!hub) throw new Error('Scene object "BlindZone" not found')
    this.ctl = hub.getComponent(BlindZoneController.getTypeName()) as BlindZoneController
    if (!this.ctl) throw new Error("BlindZoneController not found on BlindZone")
    const cardObj = findSceneObjectByName("Control card")
    if (!cardObj) throw new Error('Scene object "Control card" not found')
    this.card = cardObj.getComponent(ControlCard.getTypeName()) as ControlCard
    if (!this.card) throw new Error("ControlCard not found on Control card")
  }

  state(): BlindZoneState {
    return this.ctl.getState()
  }

  log(tag: string): void {
    print("[LEAF] " + tag + " " + JSON.stringify(this.state()))
  }

  /**
   * Pinch a control-card button the way a user would (SIK interactor on the UI Kit button).
   * Scenario objects: "Show button", "Driver eyes button", "Reset button", "Load button".
   */
  async press(buttonName: string): Promise<void> {
    const b = findInteractablesByName(buttonName, undefined, true)[0]
    if (!b) throw new Error('Button "' + buttonName + '" not found or not enabled')
    await this.interactor.trigger(b)
    await sleep(300)
  }

  /** Put the Lens back to a known state: zone hidden, standing on the start point, no load, default height. */
  async clean(): Promise<void> {
    this.ctl.setTestPosition(null)
    this.ctl.setLoad(false)
    this.ctl.setEyeHeight(1.9)
    // Keep the card's slider in step with the state (0.5 = 190 cm).
    if (this.card.heightSlider) this.card.heightSlider.currentValue = 0.5
    this.ctl.reset()
    await sleep(200)
  }
}
