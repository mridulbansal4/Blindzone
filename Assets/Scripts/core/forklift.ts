import { AABB, Vec3, vec3 } from "./types"
import { BlindScene, GridSpec } from "./blindGrid"

/**
 * Stand-in for a 5,000 lb (2.5 t) sit-down counterbalance forklift.
 * Published overall dimensions (Toyota 7FBH25 spec listing): 2.29 m to the fork
 * face, 1.17 m wide, mast lowered 2.13 m, overhead guard 2.11 m.
 * Every part size below those is a (default) chosen to look like the class;
 * the README and brief say so.
 */
export const FORKLIFT = {
  lengthToForkFace: 2.29,
  width: 1.17,
  mastHeight: 2.13,
  guardHeight: 2.11,
  forkLength: 1.07, // (default) 42 in forks
  eyeZ: -0.3, // (default) driver's eye, behind the truck centre, above the seat
  eyeHeightDefault: 1.9, // (default) seat index point + seated eye height
  eyeHeightMin: 1.75,
  eyeHeightMax: 2.05,
}

const HALF_L = FORKLIFT.lengthToForkFace / 2 // 1.145
const HALF_W = FORKLIFT.width / 2 // 0.585

export const REAR_Z = -HALF_L
export const FORK_FACE_Z = HALF_L
export const FORK_TIP_Z = HALF_L + FORKLIFT.forkLength // 2.215

function box(name: string, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): AABB {
  return { name: name, min: vec3(x0, y0, z0), max: vec3(x1, y1, z1) }
}

export interface ForkliftOptions {
  eyeHeight?: number
  /** Pallet load on the lowered forks (stretch criterion 5). */
  load?: boolean
}

/** Every solid part of the stand-in, as boxes. */
export function forkliftParts(opts: ForkliftOptions = {}): AABB[] {
  const parts: AABB[] = [
    box("counterweight", -HALF_W, 0, REAR_Z, HALF_W, 1.15, -0.7),
    box("body", -HALF_W, 0, -0.7, HALF_W, 1.0, 0.9),
    box("seatBack", -0.25, 1.0, -0.55, 0.25, 1.55, -0.45),
    box("guardPostRearL", HALF_W - 0.06, 1.0, -0.8, HALF_W, FORKLIFT.guardHeight, -0.74),
    box("guardPostRearR", -HALF_W, 1.0, -0.8, -HALF_W + 0.06, FORKLIFT.guardHeight, -0.74),
    box("guardPostFrontL", HALF_W - 0.06, 1.0, 0.5, HALF_W, FORKLIFT.guardHeight, 0.56),
    box("guardPostFrontR", -HALF_W, 1.0, 0.5, -HALF_W + 0.06, FORKLIFT.guardHeight, 0.56),
    box("guardRoof", -HALF_W, FORKLIFT.guardHeight - 0.06, -0.8, HALF_W, FORKLIFT.guardHeight, 0.56),
    box("mastUprightL", 0.33, 0, 0.95, 0.45, FORKLIFT.mastHeight, 1.07),
    box("mastUprightR", -0.45, 0, 0.95, -0.33, FORKLIFT.mastHeight, 1.07),
    box("mastCrosshead", -0.45, FORKLIFT.mastHeight - 0.13, 0.95, 0.45, FORKLIFT.mastHeight, 1.07),
    box("liftCylinder", -0.05, 0.2, 0.88, 0.05, 1.9, 0.96),
    box("carriage", -0.55, 0.1, 1.07, 0.55, 0.55, FORK_FACE_Z),
    box("forkL", 0.25, 0, FORK_FACE_Z, 0.37, 0.05, FORK_TIP_Z),
    box("forkR", -0.37, 0, FORK_FACE_Z, -0.25, 0.05, FORK_TIP_Z),
  ]
  if (opts.load) parts.push(loadBox())
  return parts
}

/** (default) 1.0 m wide x 1.2 m deep pallet load, 1.8 m tall overall, on the lowered forks. */
export function loadBox(): AABB {
  return box("palletLoad", -0.5, 0.05, FORK_FACE_Z, 0.5, 1.8, FORK_FACE_Z + 1.2)
}

export function eyePoint(eyeHeight: number = FORKLIFT.eyeHeightDefault): Vec3 {
  return vec3(0, eyeHeight, FORKLIFT.eyeZ)
}

/** The machine's own floor footprint (not drawn on). */
export function forkliftFootprint(opts: ForkliftOptions = {}): AABB[] {
  const fp = [box("truck", -HALF_W, 0, REAR_Z, HALF_W, 2.2, FORK_FACE_Z)]
  if (opts.load) fp.push(loadBox())
  return fp
}

export function forkliftScene(opts: ForkliftOptions = {}): BlindScene {
  const h = opts.eyeHeight === undefined ? FORKLIFT.eyeHeightDefault : opts.eyeHeight
  return {
    eye: eyePoint(h),
    occluders: forkliftParts(opts),
    footprint: forkliftFootprint(opts),
  }
}

/** 12 m x 12 m, 10 cm cells, centred on the truck (brief: Where things live). */
export const DEFAULT_GRID: GridSpec = {
  centerX: 0,
  centerZ: 0,
  sizeX: 12,
  sizeZ: 12,
  cell: 0.1,
}

/** Where the walk-in marked point goes: 3 m beyond the fork tips (brief: done criterion 2). */
export const MARKED_POINT_Z = FORK_TIP_Z + 3
