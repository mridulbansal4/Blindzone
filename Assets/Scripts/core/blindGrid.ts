import {
  AABB,
  Vec3,
  ZONE_AMBER,
  ZONE_CLEAR,
  ZONE_FLOOR,
  ZONE_OCCUPIED,
  ZONE_RED,
  ZoneLevel,
} from "./types"
import { insideFootprint, isVisible } from "./visibility"

/** NIOSH blind-area diagram target heights, in metres. */
export const TARGET_HEIGHTS = {
  floor: 0.0,
  amber: 0.9,
  red: 1.5,
}

/** Floor targets sit a hair above y = 0 so a ray never runs exactly along a box's bottom face. */
const FLOOR_EPS = 0.005

export interface GridSpec {
  /** Centre of the grid on the floor (forklift frame), metres. */
  centerX: number
  centerZ: number
  /** Full width (x) and depth (z) in metres. */
  sizeX: number
  sizeZ: number
  /** Cell edge length in metres. */
  cell: number
}

export interface BlindScene {
  eye: Vec3
  occluders: AABB[]
  /** Boxes whose floor footprint is the machine itself: those cells are ZONE_OCCUPIED. */
  footprint: AABB[]
}

export interface BlindGrid {
  spec: GridSpec
  nx: number
  nz: number
  /** Row-major, index = iz * nx + ix. */
  levels: Uint8Array
}

export function gridDims(spec: GridSpec): { nx: number; nz: number } {
  return {
    nx: Math.max(1, Math.round(spec.sizeX / spec.cell)),
    nz: Math.max(1, Math.round(spec.sizeZ / spec.cell)),
  }
}

/** Centre of cell (ix, iz) on the floor. */
export function cellCenter(spec: GridSpec, ix: number, iz: number): { x: number; z: number } {
  return {
    x: spec.centerX - spec.sizeX / 2 + (ix + 0.5) * spec.cell,
    z: spec.centerZ - spec.sizeZ / 2 + (iz + 0.5) * spec.cell,
  }
}

/** Zone level at one floor point. */
export function classifyPoint(scene: BlindScene, x: number, z: number): ZoneLevel {
  for (let i = 0; i < scene.footprint.length; i++) {
    if (insideFootprint(x, z, scene.footprint[i])) return ZONE_OCCUPIED
  }
  // Each level requires every lower height to be hidden too, so test bottom up
  // and stop at the first visible height.
  if (isVisible(scene.eye, { x: x, y: TARGET_HEIGHTS.floor + FLOOR_EPS, z: z }, scene.occluders)) {
    return ZONE_CLEAR
  }
  if (isVisible(scene.eye, { x: x, y: TARGET_HEIGHTS.amber, z: z }, scene.occluders)) {
    return ZONE_FLOOR
  }
  if (isVisible(scene.eye, { x: x, y: TARGET_HEIGHTS.red, z: z }, scene.occluders)) {
    return ZONE_AMBER
  }
  return ZONE_RED
}

/** Classify every cell. Call on change (toggle, height, load), not every frame. */
export function computeBlindGrid(scene: BlindScene, spec: GridSpec): BlindGrid {
  const dims = gridDims(spec)
  const levels = new Uint8Array(dims.nx * dims.nz)
  for (let iz = 0; iz < dims.nz; iz++) {
    for (let ix = 0; ix < dims.nx; ix++) {
      const c = cellCenter(spec, ix, iz)
      levels[iz * dims.nx + ix] = classifyPoint(scene, c.x, c.z)
    }
  }
  return { spec: spec, nx: dims.nx, nz: dims.nz, levels: levels }
}

/** Level of the cell containing floor point (x, z); ZONE_CLEAR outside the grid. */
export function levelAt(grid: BlindGrid, x: number, z: number): ZoneLevel {
  const s = grid.spec
  const ix = Math.floor((x - (s.centerX - s.sizeX / 2)) / s.cell)
  const iz = Math.floor((z - (s.centerZ - s.sizeZ / 2)) / s.cell)
  if (ix < 0 || iz < 0 || ix >= grid.nx || iz >= grid.nz) return ZONE_CLEAR
  return grid.levels[iz * grid.nx + ix]
}

/** Floor area in m² of cells at exactly this level. */
export function areaOfLevel(grid: BlindGrid, level: ZoneLevel): number {
  let n = 0
  for (let i = 0; i < grid.levels.length; i++) if (grid.levels[i] === level) n++
  return n * grid.spec.cell * grid.spec.cell
}

/** Centre of the cell at `level` nearest to (x, z), or null if there is none. */
export function nearestCellOfLevel(
  grid: BlindGrid,
  level: ZoneLevel,
  x: number,
  z: number,
): { x: number; z: number } | null {
  let best: { x: number; z: number } | null = null
  let bestD = Infinity
  for (let iz = 0; iz < grid.nz; iz++) {
    for (let ix = 0; ix < grid.nx; ix++) {
      if (grid.levels[iz * grid.nx + ix] !== level) continue
      const c = cellCenter(grid.spec, ix, iz)
      const d = (c.x - x) * (c.x - x) + (c.z - z) * (c.z - z)
      if (d < bestD) {
        bestD = d
        best = c
      }
    }
  }
  return best
}

/**
 * Centre of a red strip crossing the line z = zLine: the middle of the widest run of red cells on that
 * row (ties go to the run nearest x = 0).
 * Used to place the marked "stand here" point in the middle of a strip, not on its edge.
 */
export function redStripCenterAt(grid: BlindGrid, zLine: number): { x: number; z: number } | null {
  const s = grid.spec
  const iz = Math.floor((zLine - (s.centerZ - s.sizeZ / 2)) / s.cell)
  if (iz < 0 || iz >= grid.nz) return null
  const runs: { a: number; b: number }[] = []
  let start = -1
  for (let ix = 0; ix <= grid.nx; ix++) {
    const red = ix < grid.nx && grid.levels[iz * grid.nx + ix] === ZONE_RED
    if (red && start < 0) start = ix
    if (!red && start >= 0) {
      runs.push({ a: start, b: ix - 1 })
      start = -1
    }
  }
  if (runs.length === 0) return null
  // Prefer the widest run (easiest to stand in); break ties by closeness to centre.
  let best = runs[0]
  for (let i = 1; i < runs.length; i++) {
    const w = runs[i].b - runs[i].a
    const bw = best.b - best.a
    const ci = Math.abs(cellCenter(s, (runs[i].a + runs[i].b) / 2, iz).x)
    const cb = Math.abs(cellCenter(s, (best.a + best.b) / 2, iz).x)
    if (w > bw || (w === bw && ci < cb)) best = runs[i]
  }
  return cellCenter(s, (best.a + best.b) / 2, iz)
}
