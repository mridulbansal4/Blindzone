import { forkliftParts, loadBox } from "./core/forklift"
import { AABB } from "./core/types"

/**
 * Keeps the stand-in's meshes identical to the engine's boxes.
 *
 * Lives on "Forklift (stand-in)", a child of ForkliftRoot (whose local frame is
 * the engine frame scaled x100, so 1 unit here = 1 m). Each child is a unit box
 * named after one engine part; on awake we re-apply position and scale from
 * forkliftParts() so what you see is exactly what the blind-area engine ray-casts
 * against, even if forklift.ts changes after the scene was authored.
 */
@component
export class ForkliftStandIn extends BaseScriptComponent {
  private parts: { [name: string]: SceneObject } = {}

  onAwake(): void {
    const n = this.sceneObject.getChildrenCount()
    for (let i = 0; i < n; i++) {
      const c = this.sceneObject.getChild(i)
      this.parts[c.name] = c
    }
    const boxes: AABB[] = forkliftParts().concat([loadBox()])
    let missing = 0
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]
      const so = this.parts[b.name]
      if (!so) {
        missing++
        print("[ForkliftStandIn] missing part " + b.name)
        continue
      }
      const t = so.getTransform()
      t.setLocalPosition(
        new vec3((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2),
      )
      t.setLocalScale(new vec3(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z))
      t.setLocalRotation(quat.quatIdentity())
    }
    print("[ForkliftStandIn] " + (boxes.length - missing) + "/" + boxes.length + " parts synced to forkliftParts()")
  }

  /** Show or hide the pallet load box (stretch criterion 5). */
  setLoadVisible(on: boolean): void {
    const so = this.parts["palletLoad"]
    if (so) so.enabled = on
  }
}
