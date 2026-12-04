import { AABB, Vec3 } from "./types"

/**
 * Does the open segment p0 -> p1 pass through the box?
 * Slab method (Kay & Kajiya 1986; Williams et al. 2005). Hits that only touch
 * the very ends of the segment (t < eps or t > 1 - eps) are ignored, so a
 * target lying on a box face, or an eye on a box face, doesn't block itself.
 */
export function segmentHitsAABB(p0: Vec3, p1: Vec3, box: AABB, eps: number = 1e-6): boolean {
  let tMin = eps
  let tMax = 1 - eps
  const o = [p0.x, p0.y, p0.z]
  const d = [p1.x - p0.x, p1.y - p0.y, p1.z - p0.z]
  const lo = [box.min.x, box.min.y, box.min.z]
  const hi = [box.max.x, box.max.y, box.max.z]
  for (let a = 0; a < 3; a++) {
    if (Math.abs(d[a]) < 1e-12) {
      // Parallel to this slab: miss unless the origin lies strictly inside it.
      if (o[a] <= lo[a] || o[a] >= hi[a]) return false
      continue
    }
    let t1 = (lo[a] - o[a]) / d[a]
    let t2 = (hi[a] - o[a]) / d[a]
    if (t1 > t2) {
      const tmp = t1
      t1 = t2
      t2 = tmp
    }
    if (t1 > tMin) tMin = t1
    if (t2 < tMax) tMax = t2
    if (tMin >= tMax) return false
  }
  return true
}

/** Can the eye see the target point? True when no occluder blocks the sight line. */
export function isVisible(eye: Vec3, target: Vec3, occluders: AABB[]): boolean {
  for (let i = 0; i < occluders.length; i++) {
    if (segmentHitsAABB(eye, target, occluders[i])) return false
  }
  return true
}

/** Is a point (x, z) on the floor inside a box's footprint? */
export function insideFootprint(x: number, z: number, box: AABB): boolean {
  return x > box.min.x && x < box.max.x && z > box.min.z && z < box.max.z
}
