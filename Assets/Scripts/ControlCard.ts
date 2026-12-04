import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton"
import { Slider } from "SpectaclesUIKit.lspkg/Scripts/Components/Slider/Slider"
import { RoundedRectangle } from "SpectaclesUIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"
import { FORKLIFT } from "./core/forklift"

/** Anything UI Kit lets us fade (buttons, the backplate shape, slider visuals). */
interface Fadeable {
  opacity: number
}

/**
 * The small control card: big UI Kit buttons (Show blind area, Driver's eyes, Reset,
 * stretch: Load on forks) plus a driver-height slider and a status line.
 *
 * It lazily follows the user so it stays ~55 cm ahead and 25 cm below eye level, facing
 * them, and is dimmed until the user looks down toward it (gaze within `litWithinDeg` of the
 * card), so it stays out of the way while they look at the floor. It knows nothing about the blind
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

  @input
  @hint("Card is fully lit when the gaze is within this many degrees of it")
  litWithinDeg: number = 22

  @input
  @hint("Opacity while the user is not looking at the card")
  dimOpacity: number = 0.35

  onShowPressed: () => void = () => {}
  onEyesPressed: () => void = () => {}
  onResetPressed: () => void = () => {}
  onLoadPressed: () => void = () => {}
  onHeightChanged: (cm: number) => void = () => {}

  private following = false
  private placed = false
  private opacity = 1
  private fadeables: Fadeable[] = []
  private texts: { text: Text; base: vec4 }[] = []
  private testGaze: vec3 | null = null
  private frames = 0
  private heightTimer: DelayedCallbackEvent | null = null
  private pendingCm = 0

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.wire())
    this.createEvent("UpdateEvent").bind(() => {
      this.follow()
      this.updateDimming()
    })
  }

  /** Current card opacity (1 = lit, dimOpacity = dimmed). */
  getOpacity(): number {
    return this.opacity
  }

  /** How many UI Kit visuals and Texts the dimming drives (for LEAF). */
  getFadeableCount(): number {
    return this.fadeables.length + this.texts.length
  }

  /** True while the user's gaze is on the card. */
  isLookedAt(): boolean {
    return this.gazeAngleDeg() <= this.litWithinDeg
  }

  /** LEAF hook: pretend the gaze points along this world direction (null = use the camera). */
  setTestGaze(dir: vec3 | null): void {
    this.testGaze = dir ? dir.normalize() : null
  }

  /** World direction from the camera to the card's centre. */
  directionToCard(): vec3 {
    return this.sceneObject.getTransform().getWorldPosition().sub(this.camera.getTransform().getWorldPosition()).normalize()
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
  /**
   * The label follows the slider at once; the (expensive, ~300 ms in Preview) zone recompute runs once
   * the drag has rested for 0.2 s, instead of on every value change.
   */
  setHeightCm(cm: number): void {
    this.showHeightCm(cm)
    this.pendingCm = cm
    if (!this.heightTimer) {
      this.heightTimer = this.createEvent("DelayedCallbackEvent")
      this.heightTimer.bind(() => this.onHeightChanged(this.pendingCm))
    }
    this.heightTimer.reset(0.2)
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

  private gazeAngleDeg(): number {
    if (!this.camera) return 180
    const gaze = this.testGaze ? this.testGaze : this.camera.getTransform().getWorldRotation().multiplyVec3(new vec3(0, 0, -1))
    const d = Math.max(-1, Math.min(1, gaze.normalize().dot(this.directionToCard())))
    return (Math.acos(d) * 180) / Math.PI
  }

  /** Fade towards lit or dim (about 0.2 s), applying the opacity to every UI Kit visual and Text. */
  private updateDimming(): void {
    // UI Kit builds its visuals during its own OnStart; collect them once every element has started.
    if (this.frames < 3) {
      if (++this.frames === 3) this.collectFadeables()
      return
    }
    const target = this.isLookedAt() ? 1 : this.dimOpacity
    if (Math.abs(target - this.opacity) < 0.005) {
      if (this.opacity === target) return
      this.opacity = target
    } else {
      this.opacity += (target - this.opacity) * Math.min(1, getDeltaTime() * 10)
    }
    this.applyOpacity(this.opacity)
  }

  private applyOpacity(a: number): void {
    for (let i = 0; i < this.fadeables.length; i++) this.fadeables[i].opacity = a
    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i]
      // Additive display: dimming means darker as well as more transparent.
      t.text.textFill.color = new vec4(t.base.x * a, t.base.y * a, t.base.z * a, t.base.w * a)
    }
  }

  /** Collect every Text and fadeable UI Kit visual under the card (after UI Kit has built its visuals). */
  private collectFadeables(): void {
    this.fadeables = []
    this.texts = []
    const add = (f: any) => {
      if (f && typeof f.opacity === "number") this.fadeables.push(f as Fadeable)
    }
    const walk = (so: SceneObject) => {
      const texts = so.getComponents("Component.Text") as Text[]
      for (let i = 0; i < texts.length; i++) this.texts.push({ text: texts[i], base: texts[i].textFill.color })
      const rects = so.getComponents(RoundedRectangle.getTypeName()) as RoundedRectangle[]
      for (let i = 0; i < rects.length; i++) add(rects[i])
      for (let i = 0; i < so.getChildrenCount(); i++) walk(so.getChild(i))
    }
    walk(this.sceneObject)
    const buttons = [this.showButton, this.eyesButton, this.resetButton, this.loadButton]
    for (let i = 0; i < buttons.length; i++) add(buttons[i])
    if (this.heightSlider) {
      add(this.heightSlider.visual)
      add(this.heightSlider.knobVisual)
      add(this.heightSlider.trackFillVisual)
    }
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
        s.onValueChange.add((v: number) =>
          this.setHeightCm((FORKLIFT.eyeHeightMin + (FORKLIFT.eyeHeightMax - FORKLIFT.eyeHeightMin) * v) * 100),
        )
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
