/**
 * Evidence: the engine's blind area matches closed-form shadow geometry.
 *
 * Eye at height H. A long wall of height h whose far face is at horizontal
 * distance d from the eye. A sight line from the eye to a target of height t
 * at distance D clears the wall's far top edge only when
 *     H - (H - t) * d / D >= h   <=>   D >= d * (H - t) / (H - h)
 * so the target is hidden for d < D < d * (H - t) / (H - h). (Similar
 * triangles; the same construction as the ISO 5006 / ISO 13564-1 lab method,
 * which traces the shadows of lamps placed at the driver's eye point.) A pillar taller than the eye hides a wedge
 * that never ends: its width at distance D is (width at the pillar) * D / d.
 *
 * Every case must agree to within one grid cell (10 cm).
 */
import { describe, expect, it } from "vitest"
import {
  BlindScene,
  GridSpec,
  TARGET_HEIGHTS,
  classifyPoint,
  computeBlindGrid,
  levelAt,
} from "../Assets/Scripts/core/blindGrid"
import { AABB, ZONE_AMBER, ZONE_CLEAR, ZONE_FLOOR, ZONE_RED, vec3 } from "../Assets/Scripts/core/types"

const CELL = 0.1
const H = 1.9

function wallScene(h: number, dFar: number): BlindScene {
  const wall: AABB = { name: "wall", min: vec3(-50, 0, dFar - 0.05), max: vec3(50, h, dFar) }
  return { eye: vec3(0, H, 0), occluders: [wall], footprint: [] }
}

/** Walk outward along +z and return where the first visible point at this level boundary is. */
function shadowEnd(scene: BlindScene, minLevel: number, from: number): number {
  for (let z = from; z < 60; z += 0.01) {
    if (classifyPoint(scene, 0, z) < minLevel) return z
  }
  return Infinity
}

describe("closed-form shadow length behind a wall", () => {
  const cases = [
    { h: 1.0, d: 2.0 },
    { h: 1.15, d: 0.845 }, // forklift counterweight top behind the default eye
    { h: 0.5, d: 3.0 },
    { h: 1.6, d: 1.6 }, // pallet load in front of the eye
  ]
  for (const c of cases) {
    const scene = wallScene(c.h, c.d)
    it(`floor shadow, wall h=${c.h} m at d=${c.d} m`, () => {
      const expected = (c.d * H) / (H - c.h)
      expect(Math.abs(shadowEnd(scene, ZONE_FLOOR, c.d + 0.01) - expected)).toBeLessThan(CELL)
    })
    if (c.h > TARGET_HEIGHTS.amber) {
      it(`0.9 m shadow, wall h=${c.h} m at d=${c.d} m`, () => {
        const expected = (c.d * (H - TARGET_HEIGHTS.amber)) / (H - c.h)
        if (expected <= c.d) {
          expect(classifyPoint(scene, 0, c.d + 0.02)).toBeLessThan(ZONE_AMBER)
        } else {
          expect(Math.abs(shadowEnd(scene, ZONE_AMBER, c.d + 0.01) - expected)).toBeLessThan(CELL)
        }
      })
    }
    if (c.h > TARGET_HEIGHTS.red) {
      it(`1.5 m shadow, wall h=${c.h} m at d=${c.d} m`, () => {
        const expected = (c.d * (H - TARGET_HEIGHTS.red)) / (H - c.h)
        expect(Math.abs(shadowEnd(scene, ZONE_RED, c.d + 0.01) - expected)).toBeLessThan(CELL)
      })
    }
  }

  it("a wall lower than the target height never hides that height", () => {
    const scene = wallScene(0.8, 2.0)
    for (let z = 2.05; z < 20; z += 0.25) expect(classifyPoint(scene, 0, z)).toBeLessThan(ZONE_AMBER)
  })
})

describe("closed-form wedge behind a pillar taller than the eye", () => {
  // Pillar 0.10 m wide (x from 0.35 to 0.45), far face 1.2 m ahead, 2.5 m tall.
  const pillar: AABB = { name: "pillar", min: vec3(0.35, 0, 1.1), max: vec3(0.45, 2.5, 1.2) }
  const scene: BlindScene = { eye: vec3(0, H, 0), occluders: [pillar], footprint: [] }
  for (const D of [3, 5, 8]) {
    it(`hidden band at D=${D} m matches the similar-triangles wedge`, () => {
      // Near face (z=1.1) bounds the outer edge, far face (z=1.2) the inner edge.
      const inner = (0.35 * D) / 1.2
      const outer = (0.45 * D) / 1.1
      const mid = (inner + outer) / 2
      expect(classifyPoint(scene, mid, D)).toBe(ZONE_RED)
      expect(classifyPoint(scene, inner - CELL, D)).toBe(ZONE_CLEAR)
      expect(classifyPoint(scene, outer + CELL, D)).toBe(ZONE_CLEAR)
    })
  }
})

describe("grid bookkeeping", () => {
  const spec: GridSpec = { centerX: 0, centerZ: 0, sizeX: 4, sizeZ: 4, cell: CELL }
  it("levelAt reads back the cell that classifyPoint computed", () => {
    const scene = wallScene(1.0, 1.0)
    const g = computeBlindGrid(scene, spec)
    expect(g.nx).toBe(40)
    expect(g.nz).toBe(40)
    expect(levelAt(g, 0.05, 1.45)).toBe(classifyPoint(scene, 0.05, 1.45))
    expect(levelAt(g, 0.05, -1.45)).toBe(ZONE_CLEAR)
  })
  it("levelAt outside the grid is clear", () => {
    const g = computeBlindGrid(wallScene(1.0, 1.0), spec)
    expect(levelAt(g, 99, 99)).toBe(ZONE_CLEAR)
  })
})
