/**
 * BlindZone core types. Pure TypeScript: no Lens Studio APIs, so the same
 * code runs in the Lens and in Node unit tests.
 *
 * Units are METRES. Forklift frame: origin on the floor at the centre of the
 * truck's footprint, +y up, +z toward the forks (front), -z toward the
 * counterweight (rear). The Lens layer converts to centimetres.
 */

export interface Vec3 {
  x: number
  y: number
  z: number
}

/** Axis-aligned box: one solid part of the machine that can block the driver's view. */
export interface AABB {
  name: string
  min: Vec3
  max: Vec3
}

/**
 * Zone levels follow NIOSH's three blind-area target heights.
 * A cell's level is the highest height h such that every target height <= h
 * at that cell is hidden from the driver's eye.
 */
export const ZONE_CLEAR = 0 // the floor here is visible
export const ZONE_FLOOR = 1 // only floor level (0 m) is hidden: feet, dropped items
export const ZONE_AMBER = 2 // 0 m and 0.9 m hidden: a crouching worker can't be seen
export const ZONE_RED = 3 // 0, 0.9 and 1.5 m hidden: a standing adult can't be seen
export const ZONE_OCCUPIED = 255 // under the machine itself; not drawn

export type ZoneLevel = number

export function vec3(x: number, y: number, z: number): Vec3 {
  return { x: x, y: y, z: z }
}
