import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton"
import { Slider } from "SpectaclesUIKit.lspkg/Scripts/Components/Slider/Slider"

/**
 * The small control card: big UI Kit buttons (Show blind area, Driver's eyes, Reset,
 * stretch: Load on forks) plus a driver-height slider and a status line.
 *
 * It lazily follows the user so it stays ~55 cm ahead and 25 cm below eye level, facing
 * them. (The brief's "dimmed until you look down" is not built.) It knows nothing about the blind
 * area: the controller assigns the on*Pressed callbacks and pushes labels/status back in.
 */
@component
export class ControlCard extends BaseScriptComponent {
  @input
  camera: SceneObject

  @input
  showButton: BaseButton

  @input
  showLabel: Text

  @input
  eyesButton: BaseButton

  @input
  eyesLabel: Text

  @input
  resetButton: BaseButton

  @input
  @allowUndefined
  loadButton: BaseButton

  @input
  @allowUndefined
  loadLabel: Text

  @input
  @allowUndefined
  heightSlider: Slider

  @input
  @allowUndefined
  heightLabel: Text

  @input
  @allowUndefined
  statusText: Text

  @input
  @hint("Distance ahead of the eyes, cm")
  distanceCm: number = 55

  @input
  @hint("Drop below eye level, cm")
  dropCm: number = 25

  @input
  @hint("Sideways offset, cm (negative = left), so the card never covers the floor straight ahead")
  lateralCm: number = -12

  @input
  @hint("Card re-centres when it drifts this far from its target, cm")
  followSlackCm: number = 20

  onShowPressed: () => void = () => {}
  onEyesPressed: () => void = () => {}
  onResetPressed: () => void = () => {}
  onLoadPressed: () => void = () => {}
  onHeightChanged: (cm: number) => void = () => {}

  private following = false
  private placed = false

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.wire())
    this.createEvent("UpdateEvent").bind(() => this.follow())
  }

  // Buttons and LEAF both go through these, so a test exercises the same path as a pinch.
  pressShow(): void {
    this.onShowPressed()
  }
  pressEyes(): void {
    this.onEyesPressed()
  }
  pressReset(): void {
    this.onResetPressed()
    this.placed = false
  }
  pressLoad(): void {
    this.onLoadPressed()
  }
  setHeightCm(cm: number): void {
    this.onHeightChanged(cm)
    this.showHeightCm(cm)
  }

  showHeightCm(cm: number): void {
    if (this.heightLabel) this.heightLabel.text = "Driver eye height  " + Math.round(cm) + " cm"
  }

  setLabels(zoneOn: boolean, driverOn: boolean, loadOn: boolean): void {
    if (this.showLabel) this.showLabel.text = zoneOn ? "Hide blind area" : "Show blind area"
    if (this.eyesLabel) this.eyesLabel.text = driverOn ? "Back to my spot" : "Driver's eyes"
    if (this.loadLabel) this.loadLabel.text = loadOn ? "Take load off" : "Load on forks"
  }

  setStatus(s: string): void {
    if (this.statusText) this.statusText.text = s
  }

  private wire(): void {
    const hook = (b: BaseButton, fn: () => void, name: string) => {
      if (!b) {
        print("[ControlCard] " + name + " button not wired")
        return
      }
      b.onInitialized.add(() => {
        b.onTriggerUp.add(() => fn())
      })
    }
    hook(this.showButton, () => this.pressShow(), "show")
    hook(this.eyesButton, () => this.pressEyes(), "eyes")
    hook(this.resetButton, () => this.pressReset(), "reset")
    if (this.loadButton) hook(this.loadButton, () => this.pressLoad(), "load")
    if (this.heightSlider) {
      const s = this.heightSlider
      s.onInitialized.add(() => {
        s.onValueChange.add((v: number) => this.setHeightCm(175 + 30 * v))
      })
    }
  }

  private target(): { pos: vec3; rot: quat } {
    const ct = this.camera.getTransform()
    const cam = ct.getWorldPosition()
    let f = ct.getWorldRotation().multiplyVec3(new vec3(0, 0, -1))
    f = new vec3(f.x, 0, f.z)
    if (f.length < 1e-4) f = new vec3(0, 0, -1)
    f = f.normalize()
    const right = new vec3(-f.z, 0, f.x)
    const pos = cam
      .add(f.uniformScale(this.distanceCm))
      .add(right.uniformScale(this.lateralCm))
      .add(new vec3(0, -this.dropCm, 0))
    const toCam = cam.sub(pos).normalize()
    return { pos: pos, rot: quat.lookAt(toCam, vec3.up()) }
  }

  private follow(): void {
    if (!this.camera) return
    const t = this.sceneObject.getTransform()
    const goal = this.target()
    if (!this.placed) {
      t.setWorldPosition(goal.pos)
      t.setWorldRotation(goal.rot)
      this.placed = true
      return
    }
    const d = goal.pos.distance(t.getWorldPosition())
    if (d > this.followSlackCm) this.following = true
    if (this.following) {
      const k = Math.min(1, getDeltaTime() * 4)
      t.setWorldPosition(vec3.lerp(t.getWorldPosition(), goal.pos, k))
      t.setWorldRotation(quat.slerp(t.getWorldRotation(), goal.rot, k))
      if (d < 2) this.following = false
    }
  }
}
