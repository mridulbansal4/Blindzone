/** Print the computed blind area as text (top view, forks pointing up). Usage: npx vite-node scripts/print-zone.ts [--load] [--eye=1.9] */
import { DEFAULT_GRID, forkliftScene } from "../Assets/Scripts/core/forklift"
import { areaOfLevel, computeBlindGrid } from "../Assets/Scripts/core/blindGrid"
import { ZONE_AMBER, ZONE_FLOOR, ZONE_OCCUPIED, ZONE_RED } from "../Assets/Scripts/core/types"

const load = process.argv.includes("--load")
const eyeArg = process.argv.find((a) => a.startsWith("--eye="))
const eyeHeight = eyeArg ? parseFloat(eyeArg.split("=")[1]) : undefined
const g = computeBlindGrid(forkliftScene({ load, eyeHeight }), DEFAULT_GRID)
const ch: Record<number, string> = { 0: ".", 1: "y", 2: "A", 3: "R", 255: "#" }
const step = 2 // print every 2nd cell (20 cm)
for (let iz = g.nz - 1; iz >= 0; iz -= step) {
  let row = ""
  for (let ix = 0; ix < g.nx; ix += step) row += ch[g.levels[iz * g.nx + ix]]
  console.log(row)
}
const a = (l: number) => areaOfLevel(g, l).toFixed(1)
console.log(`load=${load} eye=${eyeHeight ?? 1.9} m  red ${a(ZONE_RED)} m²  amber ${a(ZONE_AMBER)} m²  floor-only ${a(ZONE_FLOOR)} m²  occupied ${a(ZONE_OCCUPIED)} m²`)
