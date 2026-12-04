import { ZONE_AMBER, ZONE_FLOOR, ZONE_RED, ZoneLevel } from "./types"
import { FORK_FACE_Z, FORK_TIP_Z, FORKLIFT, REAR_Z } from "./forklift"

/** Headline for the floor label, by zone level (brief: Where things live). */
export function headlineFor(level: ZoneLevel): string | null {
  if (level === ZONE_RED) return "Driver can't see you here"
  if (level === ZONE_AMBER) return "Driver can't see you if you crouch"
  if (level === ZONE_FLOOR) return "Driver can't see the floor here"
  return null
}

/**
 * Where a floor point is relative to the machine, e.g. "3.1 m in front of the forks".
 * Distance is to the nearest point of the truck (body plus forks), to one decimal.
 */
export function whereRelative(x: number, z: number): string {
  const halfW = FORKLIFT.width / 2
  const front = FORK_TIP_Z
  const nx = Math.max(-halfW, Math.min(halfW, x))
  const nz = Math.max(REAR_Z, Math.min(front, z))
  const d = Math.sqrt((x - nx) * (x - nx) + (z - nz) * (z - nz))
  const dist = d.toFixed(1) + " m"
  if (z > FORK_FACE_Z && z - front >= Math.abs(x) - halfW) return dist + " in front of the forks"
  if (z < REAR_Z && REAR_Z - z >= Math.abs(x) - halfW) return dist + " behind the counterweight"
  return dist + " beside the forklift"
}

export function labelFor(level: ZoneLevel, x: number, z: number): string | null {
  const h = headlineFor(level)
  if (h === null) return null
  return h + " · " + whereRelative(x, z)
}

/** Should stepping from `prev` to `next` chime? Only on entering red or amber from a lower level. */
export function shouldChime(prev: ZoneLevel, next: ZoneLevel): boolean {
  const p = prev > ZONE_RED ? 0 : prev
  const n = next > ZONE_RED ? 0 : next
  return n >= ZONE_AMBER && n > p
}
