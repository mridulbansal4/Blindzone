import { describe, expect, it } from "vitest"
import { isVisible, segmentHitsAABB } from "../Assets/Scripts/core/visibility"
import { AABB, vec3 } from "../Assets/Scripts/core/types"

const unitBox: AABB = { name: "b", min: vec3(-1, -1, -1), max: vec3(1, 1, 1) }

describe("segmentHitsAABB (slab test)", () => {
  it("hits a box the segment passes straight through", () => {
    expect(segmentHitsAABB(vec3(-5, 0, 0), vec3(5, 0, 0), unitBox)).toBe(true)
  })
  it("misses a box beside the segment", () => {
    expect(segmentHitsAABB(vec3(-5, 2, 0), vec3(5, 2, 0), unitBox)).toBe(false)
  })
  it("misses when the segment stops before the box", () => {
    expect(segmentHitsAABB(vec3(-5, 0, 0), vec3(-2, 0, 0), unitBox)).toBe(false)
  })
  it("handles a segment parallel to a slab", () => {
    expect(segmentHitsAABB(vec3(0, 0, -5), vec3(0, 0, 5), unitBox)).toBe(true)
    expect(segmentHitsAABB(vec3(3, 0, -5), vec3(3, 0, 5), unitBox)).toBe(false)
  })
  it("hits on a diagonal", () => {
    expect(segmentHitsAABB(vec3(-3, -3, -3), vec3(3, 3, 3), unitBox)).toBe(true)
  })
  it("ignores a target lying exactly on a box face", () => {
    expect(segmentHitsAABB(vec3(-5, 0, 0), vec3(-1, 0, 0), unitBox)).toBe(false)
  })
})

describe("isVisible", () => {
  it("is visible with no occluders", () => {
    expect(isVisible(vec3(0, 2, 0), vec3(5, 0, 5), [])).toBe(true)
  })
  it("is hidden when any occluder blocks", () => {
    const far: AABB = { name: "far", min: vec3(50, 0, 50), max: vec3(51, 1, 51) }
    const wall: AABB = { name: "wall", min: vec3(-10, 0, 2), max: vec3(10, 3, 2.1) }
    expect(isVisible(vec3(0, 1, 0), vec3(0, 1, 5), [far, wall])).toBe(false)
  })
})
