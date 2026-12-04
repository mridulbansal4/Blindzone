/** Prints engine zone levels at the points the LEAF scenarios use. Usage: npx vite-node scripts/probe-points.ts */
import { DEFAULT_GRID, forkliftScene, MARKED_POINT_Z } from "../Assets/Scripts/core/forklift"
import { computeBlindGrid, levelAt, redStripCenterAt, areaOfLevel } from "../Assets/Scripts/core/blindGrid"
import { labelFor } from "../Assets/Scripts/core/describe"
const g = computeBlindGrid(forkliftScene({}), DEFAULT_GRID)
const m = redStripCenterAt(g, MARKED_POINT_Z)!
console.log("marked", m, levelAt(g, m.x, m.z), labelFor(levelAt(g, m.x, m.z), m.x, m.z))
const pts: [number, number][] = [[-5, -5], [-4.5, 0], [0, -1.6], [0.9, 0], [0, 2.6], [0.39, 3], [-0.39, 3], [0.9, -1.3], [-3, 4], [m.x, m.z - 1.5]]
for (const [x, z] of pts) console.log(x, z, levelAt(g, x, z))
for (const h of [1.75, 2.05]) for (const load of [false, true]) {
  const gg = computeBlindGrid(forkliftScene({ eyeHeight: h, load }), DEFAULT_GRID)
  console.log("eye", h, "load", load, "red", areaOfLevel(gg, 3).toFixed(1), "floor", areaOfLevel(gg, 1).toFixed(1))
}
