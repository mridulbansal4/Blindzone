import { describe, expect, it } from "vitest"
import {
  DEFAULT_GRID,
  FORK_TIP_Z,
  FORKLIFT,
  MARKED_POINT_Z,
  REAR_Z,
  forkliftScene,
} from "../Assets/Scripts/core/forklift"
import {
  areaOfLevel,
  cellCenter,
  classifyPoint,
  computeBlindGrid,
  TARGET_HEIGHTS,
  levelAt,
  redStripCenterAt,
} from "../Assets/Scripts/core/blindGrid"
import { labelFor, shouldChime, whereRelative } from "../Assets/Scripts/core/describe"
import { isVisible } from "../Assets/Scripts/core/visibility"
import {
  ZONE_AMBER,
  ZONE_CLEAR,
  ZONE_FLOOR,
  ZONE_OCCUPIED,
  ZONE_RED,
} from "../Assets/Scripts/core/types"

const base = computeBlindGrid(forkliftScene(), DEFAULT_GRID)

/** Red area (m²) in front of the fork face. */
function redAreaAhead(g: ReturnType<typeof computeBlindGrid>): number {
  let n = 0
  for (let iz = 0; iz < g.nz; iz++) {
    for (let ix = 0; ix < g.nx; ix++) {
      const z = g.spec.centerZ - g.spec.sizeZ / 2 + (iz + 0.5) * g.spec.cell
      if (z > FORK_TIP_Z - FORKLIFT.forkLength && g.levels[iz * g.nx + ix] === ZONE_RED) n++
    }
  }
  return n * g.spec.cell * g.spec.cell
}

describe("forklift stand-in blind area (default driver, no load)", () => {
  it("uses the 12 m x 12 m, 10 cm grid from the brief", () => {
    expect(base.nx).toBe(120)
    expect(base.nz).toBe(120)
  })

  it("marks cells under the machine as occupied", () => {
    expect(levelAt(base, 0, 0)).toBe(ZONE_OCCUPIED)
  })

  it("has red strips ahead of the forklift (mast uprights and lift cylinder)", () => {
    const strip = redStripCenterAt(base, MARKED_POINT_Z)
    expect(strip).not.toBeNull()
    expect(levelAt(base, strip!.x, strip!.z)).toBe(ZONE_RED)
  })

  it("puts the marked point (done criterion 2) inside the 12 m grid, ~3 m beyond the fork tips", () => {
    expect(MARKED_POINT_Z - FORK_TIP_Z).toBeCloseTo(3, 5)
    expect(MARKED_POINT_Z).toBeLessThan(DEFAULT_GRID.centerZ + DEFAULT_GRID.sizeZ / 2)
  })

  it("has a floor-level band close around the machine (body and counterweight)", () => {
    expect(classifyPoint(forkliftScene(), FORKLIFT.width / 2 + 0.2, 0)).toBeGreaterThanOrEqual(ZONE_FLOOR)
    expect(classifyPoint(forkliftScene(), 0, REAR_Z - 0.3)).toBeGreaterThanOrEqual(ZONE_FLOOR)
  })

  it("is clear well out to the side", () => {
    expect(classifyPoint(forkliftScene(), 4.5, -0.2)).toBe(ZONE_CLEAR)
  })

  it("is honest about the rear: a standing adult 3 m behind the counterweight is visible", () => {
    expect(classifyPoint(forkliftScene(), 0, REAR_Z - 3)).not.toBe(ZONE_RED)
  })

  it("levels are monotonic: wherever a taller target is hidden, every lower target is hidden too", () => {
    // classifyPoint stops at the first visible height, which is only correct if the hidden heights at a
    // cell are always "everything up to some height". Check that property directly, cell by cell.
    const scene = forkliftScene({})
    const heights = [0.005, TARGET_HEIGHTS.amber, TARGET_HEIGHTS.red]
    let checked = 0
    for (let iz = 0; iz < base.nz; iz += 2) {
      for (let ix = 0; ix < base.nx; ix += 2) {
        const c = cellCenter(DEFAULT_GRID, ix, iz)
        if (levelAt(base, c.x, c.z) === ZONE_OCCUPIED) continue
        const hidden = heights.map((h) => !isVisible(scene.eye, { x: c.x, y: h, z: c.z }, scene.occluders))
        for (let k = 1; k < hidden.length; k++) if (hidden[k]) expect(hidden[k - 1]).toBe(true)
        // ...and the stored level is exactly the number of hidden heights.
        expect(levelAt(base, c.x, c.z)).toBe(hidden.filter(Boolean).length)
        checked++
      }
    }
    expect(checked).toBeGreaterThan(3000)
  })
})

describe("stretch: load on forks and driver height", () => {
  it("a 1.8 m pallet load makes the red area ahead of the forklift much larger", () => {
    const loaded = computeBlindGrid(forkliftScene({ load: true }), DEFAULT_GRID)
    const before = redAreaAhead(base)
    const after = redAreaAhead(loaded)
    // Measured: about 10.7 m² -> 16.9 m² inside the 12 m grid (the load hides the mast strips it covers).
    expect(after - before).toBeGreaterThan(4)
  })

  it("a load lower than the driver's eye only hides a standing adult close in (closed form)", () => {
    // Load top 1.8 m, eye 1.9 m, load far face 2.645 m ahead of the eye:
    // 1.5 m target hidden for D < 2.645 * (1.9 - 1.5) / (1.9 - 1.8) = 10.58 m from the eye.
    const scene = forkliftScene({ load: true })
    const eyeZ = FORKLIFT.eyeZ
    expect(classifyPoint(scene, 1.2, eyeZ + 10.3)).toBe(ZONE_RED)
    expect(classifyPoint(scene, 1.2, eyeZ + 10.9)).not.toBe(ZONE_RED)
  })

  it("a shorter driver sees less: more hidden floor at 1.75 m than at 2.05 m", () => {
    const hidden = (h: number) => {
      const g = computeBlindGrid(forkliftScene({ eyeHeight: h }), DEFAULT_GRID)
      return areaOfLevel(g, ZONE_FLOOR) + areaOfLevel(g, ZONE_AMBER) + areaOfLevel(g, ZONE_RED)
    }
    expect(hidden(FORKLIFT.eyeHeightMin)).toBeGreaterThan(hidden(FORKLIFT.eyeHeightMax))
  })

  it("recomputes fast enough to feel instant (< 1 s, brief done criterion 1)", () => {
    const t0 = Date.now()
    computeBlindGrid(forkliftScene({ load: true }), DEFAULT_GRID)
    expect(Date.now() - t0).toBeLessThan(1000)
  })
})

describe("floor label and chime", () => {
  it("describes positions relative to the machine", () => {
    expect(whereRelative(0, FORK_TIP_Z + 3.1)).toBe("3.1 m in front of the forks")
    expect(whereRelative(0, REAR_Z - 2)).toBe("2.0 m behind the counterweight")
    expect(whereRelative(2, 0)).toBe("1.4 m beside the forklift")
  })
  it("labels only coloured cells", () => {
    expect(labelFor(ZONE_RED, 0, FORK_TIP_Z + 3)).toBe("Driver can't see you here · 3.0 m in front of the forks")
    expect(labelFor(ZONE_CLEAR, 0, 5)).toBeNull()
  })
  it("chimes once on entering red or amber from a lower level, not while inside", () => {
    expect(shouldChime(ZONE_CLEAR, ZONE_RED)).toBe(true)
    expect(shouldChime(ZONE_FLOOR, ZONE_AMBER)).toBe(true)
    expect(shouldChime(ZONE_RED, ZONE_RED)).toBe(false)
    expect(shouldChime(ZONE_RED, ZONE_AMBER)).toBe(false)
    expect(shouldChime(ZONE_CLEAR, ZONE_FLOOR)).toBe(false)
    expect(shouldChime(ZONE_OCCUPIED, ZONE_RED)).toBe(true)
  })
})
