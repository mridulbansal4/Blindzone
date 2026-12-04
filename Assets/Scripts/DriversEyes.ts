import { FORKLIFT } from "./core/forklift"

/**
 * "Driver's eyes": the camera is device-tracked and can't be moved, so we move the
 * world instead. WorldRoot (floor, racks, forklift, zone) is shifted and turned so the
 * driver's eye point lands on the camera and the forks point the way the user is facing.
 * exit() puts the world back; returnToStart() re-anchors the world so the user stands
 * on the start point again (Reset).
 */
@component
export class DriversEyes extends BaseScriptComponent {
  @input
  worldRoot: SceneObject

  @input
  forkliftRoot: SceneObject

  @input
  camera: SceneObject

  private active = false
  private homePos: vec3 = vec3.zero()
  private homeRot: quat = quat.quatIdentity()
  /** World pose before entering the driver's seat, restored by exit(). */
  private savedPos: vec3 = vec3.zero()
  private savedRot: quat = quat.quatIdentity()
  /** The user's start pose, in WorldRoot's frame as authored. */
  private startLocal: vec3 | null = null
  private startYawLocal = 0
  private frames = 0

  onAwake(): void {
    const t = this.worldRoot.getTransform()
    this.homePos = t.getWorldPosition()
    this.homeRot = t.getWorldRotation()
    this.createEvent("UpdateEvent").bind(() => {
      // Capture the start point once tracking has settled for a couple of frames.
      if (this.startLocal === null && ++this.frames >= 3) this.captureStart()
    })
  }

  isActive(): boolean {
    return this.active
  }

  enter(eyeHeight: number): void {
    const wt = this.worldRoot.getTransform()
    if (!this.active) {
      this.savedPos = wt.getWorldPosition()
      this.savedRot = wt.getWorldRotation()
    }
    // Start from the saved pose so repeated calls (e.g. height slider) don't accumulate.
    wt.setWorldPosition(this.savedPos)
    wt.setWorldRotation(this.savedRot)
    const delta = yawOf(this.cameraForward()) - yawOf(this.forksForward())
    wt.setWorldRotation(quat.angleAxis(delta, vec3.up()).multiply(this.savedRot))
    const eye = this.eyeWorld(eyeHeight)
    const cam = this.camera.getTransform().getWorldPosition()
    wt.setWorldPosition(wt.getWorldPosition().add(cam.sub(eye)))
    this.active = true
  }

  exit(): void {
    if (!this.active) return
    const wt = this.worldRoot.getTransform()
    wt.setWorldPosition(this.savedPos)
    wt.setWorldRotation(this.savedRot)
    this.active = false
  }

  /** Re-anchor the world so the camera is on the start point, facing the start direction. */
  returnToStart(): void {
    this.active = false
    const wt = this.worldRoot.getTransform()
    if (this.startLocal === null) {
      wt.setWorldPosition(this.homePos)
      wt.setWorldRotation(this.homeRot)
      return
    }
    const camYaw = yawOf(this.cameraForward())
    const rot = quat.angleAxis(camYaw - this.startYawLocal, vec3.up())
    const cam = this.camera.getTransform().getWorldPosition()
    const s = rot.multiplyVec3(this.startLocal)
    // Keep the floor at its authored height; only x/z and heading move.
    wt.setWorldRotation(rot)
    wt.setWorldPosition(new vec3(cam.x - s.x, this.homePos.y, cam.z - s.z))
  }

  /** Distance from the camera to the eye point, cm. */
  eyeErrorCm(eyeHeight: number = FORKLIFT.eyeHeightDefault): number {
    const d = this.eyeWorld(eyeHeight).sub(this.camera.getTransform().getWorldPosition())
    return Math.round(d.length * 10) / 10
  }

  headingErrorDeg(): number {
    let d = (yawOf(this.cameraForward()) - yawOf(this.forksForward())) * (180 / Math.PI)
    while (d > 180) d -= 360
    while (d < -180) d += 360
    return Math.round(Math.abs(d) * 10) / 10
  }

  /** How far (x/z, cm) the user is from the start point, in the warehouse's frame. */
  userFromStartCm(): number {
    if (this.startLocal === null) return 0
    const p = this.worldRoot.getTransform().getInvertedWorldTransform().multiplyPoint(this.camera.getTransform().getWorldPosition())
    const dx = p.x - this.startLocal.x
    const dz = p.z - this.startLocal.z
    return Math.round(Math.sqrt(dx * dx + dz * dz) * 10) / 10
  }

  private captureStart(): void {
    const inv = this.worldRoot.getTransform().getInvertedWorldTransform()
    const p = inv.multiplyPoint(this.camera.getTransform().getWorldPosition())
    this.startLocal = new vec3(p.x, 0, p.z)
    this.startYawLocal = yawOf(this.cameraForward()) - yawOf(this.worldRoot.getTransform().getWorldRotation().multiplyVec3(new vec3(0, 0, 1)))
  }

  private eyeWorld(eyeHeight: number): vec3 {
    return this.forkliftRoot.getTransform().getWorldTransform().multiplyPoint(new vec3(0, eyeHeight, FORKLIFT.eyeZ))
  }

  private cameraForward(): vec3 {
    return this.camera.getTransform().getWorldRotation().multiplyVec3(new vec3(0, 0, -1))
  }

  private forksForward(): vec3 {
    return this.forkliftRoot.getTransform().getWorldRotation().multiplyVec3(new vec3(0, 0, 1))
  }
}

/** Heading of a direction on the floor: 0 along +Z, +90° along +X (radians). */
function yawOf(d: vec3): number {
  return Math.atan2(d.x, d.z)
}
