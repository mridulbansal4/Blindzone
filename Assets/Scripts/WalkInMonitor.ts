import { BlindGrid, levelAt } from "./core/blindGrid"
import { labelFor, shouldChime } from "./core/describe"
import { ZONE_CLEAR, ZONE_OCCUPIED } from "./core/types"

export interface WalkInStatus {
  level: number
  labelVisible: boolean
  labelText: string
  chimeCount: number
  testPositionActive: boolean
}

/**
 * Each frame: where are the user's feet in the forklift frame, which zone cell is that,
 * and should we chime / show the floor label?
 *
 * The camera's world position is mapped into ForkliftRoot's local frame, which is the
 * engine frame (metres), so the engine's levelAt / shouldChime / labelFor are used as is.
 */
@component
export class WalkInMonitor extends BaseScriptComponent {
  @input
  camera: SceneObject

  @input
  forkliftRoot: SceneObject

  @input
  @hint("Root of the floor label (lies flat on the floor, 40 cm ahead of the feet)")
  label: SceneObject

  @input
  labelText: Text

  @input
  @hint("Short chime, LowLatency, spatial; its SceneObject is moved to the user's feet")
  chime: AudioComponent

  @input
  @hint("How far ahead of the feet the label lies, cm")
  labelAheadCm: number = 40

  private grid: BlindGrid | null = null
  private paused = false
  private testPos: { x: number; z: number } | null = null
  private prevLevel = ZONE_CLEAR
  private level = ZONE_CLEAR
  private chimeCount = 0
  private labelVisible = false
  private text = ""
  private feet = { x: 0, z: 0 }

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => {
      if (this.label) this.label.enabled = false
      if (this.chime) {
        this.chime.playbackMode = Audio.PlaybackMode.LowLatency
        try {
          this.chime.spatialAudio.enabled = true
        } catch (e) {
          print("[WalkIn] spatial audio unavailable: " + e)
        }
      }
    })
    this.createEvent("UpdateEvent").bind(() => this.tick())
  }

  /** The zone the user can walk into, or null when it is hidden (no label, no chime). */
  setGrid(g: BlindGrid | null): void {
    this.grid = g
    this.tick()
  }

  setPaused(p: boolean): void {
    this.paused = p
    this.tick()
  }

  setTestPosition(p: { x: number; z: number } | null): void {
    this.testPos = p ? { x: p.x, z: p.z } : null
    this.tick()
  }

  /** Feet position in the forklift frame, metres (test position when one is set). */
  getFeetLocal(): { x: number; z: number } {
    this.updateFeet()
    return { x: this.feet.x, z: this.feet.z }
  }

  getStatus(): WalkInStatus {
    return {
      level: this.level,
      labelVisible: this.labelVisible,
      labelText: this.text,
      chimeCount: this.chimeCount,
      testPositionActive: this.testPos !== null,
    }
  }

  private updateFeet(): void {
    if (this.testPos) {
      this.feet = { x: this.testPos.x, z: this.testPos.z }
      return
    }
    if (!this.camera || !this.forkliftRoot) return
    const inv = this.forkliftRoot.getTransform().getInvertedWorldTransform()
    const p = inv.multiplyPoint(this.camera.getTransform().getWorldPosition())
    this.feet = { x: p.x, z: p.z }
  }

  private tick(): void {
    this.updateFeet()
    let lv = ZONE_CLEAR
    if (this.grid && !this.paused) {
      lv = levelAt(this.grid, this.feet.x, this.feet.z)
      if (lv === ZONE_OCCUPIED) lv = ZONE_CLEAR
    }
    if (shouldChime(this.prevLevel, lv)) this.playChime()
    this.prevLevel = lv
    this.level = lv
    const t = labelFor(lv, this.feet.x, this.feet.z)
    this.labelVisible = t !== null
    this.text = t === null ? "" : t
    if (this.label) {
      this.label.enabled = this.labelVisible
      if (this.labelVisible) {
        if (this.labelText) this.labelText.text = this.text.replace(" · ", "\n")
        this.placeLabel()
      }
    }
  }

  private playChime(): void {
    this.chimeCount++
    if (!this.chime) return
    this.chime.getSceneObject().getTransform().setWorldPosition(this.feetWorld())
    if (this.chime.isPlaying()) this.chime.stop(false)
    this.chime.play(1)
  }

  private feetWorld(): vec3 {
    return this.forkliftRoot.getTransform().getWorldTransform().multiplyPoint(new vec3(this.feet.x, 0.012, this.feet.z))
  }

  /** Flat on the floor, 40 cm ahead of the feet, text top pointing away from the user. */
  private placeLabel(): void {
    let f = this.camera.getTransform().getWorldRotation().multiplyVec3(new vec3(0, 0, -1))
    f = new vec3(f.x, 0, f.z)
    if (f.length < 1e-4) f = new vec3(0, 0, -1)
    f = f.normalize()
    const pos = this.feetWorld().add(f.uniformScale(this.labelAheadCm))
    const t = this.label.getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(quat.lookAt(vec3.up(), f))
  }
}
