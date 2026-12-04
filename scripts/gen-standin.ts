/** Emits the forklift stand-in parts as {name, position, scale} in the engine frame (metres). Usage: npx vite-node scripts/gen-standin.ts */
import { forkliftParts, loadBox } from "../Assets/Scripts/core/forklift"
const out = [...forkliftParts(), loadBox()].map((b) => ({
  name: b.name,
  position: [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2],
  scale: [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z],
}))
console.log(JSON.stringify(out))
