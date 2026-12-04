import { areaOfLevel, BlindGrid, computeBlindGrid, gridDims, levelAt, redStripCenterAt } from "./core/blindGrid"
import { DEFAULT_GRID, FORKLIFT, forkliftScene, MARKED_POINT_Z } from "./core/forklift"
import { ZONE_AMBER, ZONE_FLOOR, ZONE_RED } from "./core/types"
import { ControlCard } from "./ControlCard"
import { DriversEyes } from "./DriversEyes"
import { ForkliftStandIn } from "./ForkliftStandIn"
import { WalkInMonitor } from "./WalkInMonitor"

/** Everything LEAF needs to check the done criteria. */
export interface BlindZoneState {
  zoneVisible: boolean
  /** Zone level of the cell under the user (0 clear, 1 floor, 2 amber, 3 red, 255 under the machine). */
  level: number
  labelVisible: boolean
  labelText: string
  chimeCount: number
  redM2: number
  amberM2: number
  floorM2: number
  /** Red m² before / after the most recent load toggle (stretch 5). */
  redBeforeM2: number
  redAfterM2: number
  loadOn: boolean
  eyeHeightCm: number
  driversEyes: boolean
  /** Distance between the driver's eye point and the camera, in cm (0 when the swap worked). */
  eyeErrorCm: number
  /** Angle between the forks' direction and the camera's view direction, degrees. */
  forkHeadingErrorDeg: number
  /** Zone level of the spot the user stood on when they swapped to the driver's eyes. */
  spotLevel: number
  /** How far the user is from the start point, measured in the warehouse's frame, cm. */
  userFromStartCm: number
  markedPointX: number
  markedPointZ: number
  lastComputeMs: number
  testPositionActive: boolean
  /** Control card opacity: 1 while the user looks at it, dimmed otherwise. */
  cardOpacity: number
  cardLookedAt: boolean
}

/**
 * Hub of the Lens. Owns the computed blind area and the one floor plane that shows it,
 * and wires the control card's buttons to the walk-in monitor and the driver's-eyes swap.
 *
 * Units: the engine works in metres in the forklift frame; ForkliftRoot's local frame is
 * that frame scaled x100, so everything parented under it (the zone plane, the marked
 * ring) is authored in metres. This is the only place the cm/m conversion happens.
 */
@component
export class BlindZoneController extends BaseScriptComponent {
  @input
  @hint("ForkliftRoot: engine frame, scale 100")
  forkliftRoot: SceneObject

  @input
  @hint("Child of ForkliftRoot with a RenderMeshVisual: the one floor plane that shows the zone")
  zonePlane: SceneObject

  @input
  zoneMaterial: Material

  @input
  @hint("Child of ForkliftRoot with a RenderMeshVisual: the marked 'stand here' ring")
  markedRing: SceneObject

  @input
  ringMaterial: Material

  @input
  standIn: ForkliftStandIn

  @input
  walkIn: WalkInMonitor

  @input
  driversEyes: DriversEyes

  @input
  @allowUndefined
  card: ControlCard

  private grid: BlindGrid | null = null
  private zoneVisible = false
  private loadOn = false
  private eyeHeight = FORKLIFT.eyeHeightDefault
  private texture: Texture | null = null
  private texProvider: ProceduralTextureProvider | null = null
  private pixels: Uint8Array | null = null
  private lastComputeMs = 0
  private redBeforeM2 = 0
  private redAfterM2 = 0
  private spotLevel = -1
  private marked = { x: 0, z: 0 }

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    if (!this.forkliftRoot || !this.zonePlane || !this.zoneMaterial || !this.walkIn || !this.driversEyes) {
      print("[BlindZone] missing scene wiring; controller disabled")
      return
    }
    this.buildZoneMesh()
    this.buildTexture()
    this.recompute()
    this.placeMarkedRing()
    this.setZoneVisible(false)
    if (this.card) {
      this.card.onShowPressed = () => this.toggleZone()
      this.card.onEyesPressed = () => this.toggleDriversEyes()
      this.card.onResetPressed = () => this.reset()
      this.card.onLoadPressed = () => this.toggleLoad()
      this.card.onHeightChanged = (cm: number) => this.setEyeHeight(cm / 100)
      this.refreshCard()
    }
    print("[BlindZone] ready: red " + areaOfLevel(this.grid!, ZONE_RED).toFixed(1) + " m², computed in " + this.lastComputeMs + " ms")
  }

  // ---- public API (buttons and LEAF) ----

  toggleZone(): void {
    this.setZoneVisible(!this.zoneVisible)
  }

  setZoneVisible(on: boolean): void {
    this.zoneVisible = on
    this.zonePlane.enabled = on
    this.walkIn.setGrid(on ? this.grid : null)
    this.refreshCard()
  }

  toggleDriversEyes(): void {
    if (this.driversEyes.isActive()) {
      this.driversEyes.exit()
      this.walkIn.setPaused(false)
    } else {
      const spot = this.walkIn.getFeetLocal()
      this.spotLevel = this.grid ? levelAt(this.grid, spot.x, spot.z) : -1
      this.walkIn.setPaused(true)
      this.driversEyes.enter(this.eyeHeight)
    }
    this.refreshCard()
  }

  /** Hide the zone, leave the driver's seat, and put the user back on the start point. */
  reset(): void {
    if (this.driversEyes.isActive()) this.driversEyes.exit()
    this.walkIn.setPaused(false)
    this.walkIn.setTestPosition(null)
    this.setZoneVisible(false)
    this.driversEyes.returnToStart()
    this.spotLevel = -1
    this.redBeforeM2 = 0
    this.redAfterM2 = 0
    this.refreshCard()
  }

  toggleLoad(): void {
    this.setLoad(!this.loadOn)
  }

  setLoad(on: boolean): void {
    if (on === this.loadOn) return
    this.redBeforeM2 = this.grid ? areaOfLevel(this.grid, ZONE_RED) : 0
    this.loadOn = on
    if (this.standIn) this.standIn.setLoadVisible(on)
    this.recompute()
    this.redAfterM2 = areaOfLevel(this.grid!, ZONE_RED)
    this.refreshCard()
  }

  /** Driver eye height in metres, clamped to the brief's 1.75–2.05 m. */
  setEyeHeight(m: number): void {
    const h = Math.max(FORKLIFT.eyeHeightMin, Math.min(FORKLIFT.eyeHeightMax, m))
    if (Math.abs(h - this.eyeHeight) < 0.0049) return
    this.eyeHeight = h
    this.recompute()
    // A before/after load comparison no longer holds at a new eye height.
    this.redBeforeM2 = 0
    this.redAfterM2 = 0
    if (this.driversEyes.isActive()) this.driversEyes.enter(this.eyeHeight)
    this.refreshCard()
  }

  /** LEAF hook: stand at a forklift-local point in metres, or null to use the camera again. */
  setTestPosition(p: { x: number; z: number } | null): void {
    this.walkIn.setTestPosition(p)
  }

  getState(): BlindZoneState {
    const g = this.grid
    const w = this.walkIn.getStatus()
    return {
      zoneVisible: this.zoneVisible,
      level: w.level,
      labelVisible: w.labelVisible,
      labelText: w.labelText,
      chimeCount: w.chimeCount,
      redM2: g ? round1(areaOfLevel(g, ZONE_RED)) : 0,
      amberM2: g ? round1(areaOfLevel(g, ZONE_AMBER)) : 0,
      floorM2: g ? round1(areaOfLevel(g, ZONE_FLOOR)) : 0,
      redBeforeM2: round1(this.redBeforeM2),
      redAfterM2: round1(this.redAfterM2),
      loadOn: this.loadOn,
      eyeHeightCm: Math.round(this.eyeHeight * 100),
      driversEyes: this.driversEyes.isActive(),
      eyeErrorCm: this.driversEyes.eyeErrorCm(this.eyeHeight),
      forkHeadingErrorDeg: this.driversEyes.headingErrorDeg(),
      spotLevel: this.spotLevel,
      userFromStartCm: this.driversEyes.userFromStartCm(),
      markedPointX: this.marked.x,
      markedPointZ: this.marked.z,
      lastComputeMs: this.lastComputeMs,
      testPositionActive: w.testPositionActive,
      cardOpacity: this.card ? Math.round(this.card.getOpacity() * 100) / 100 : 1,
      cardLookedAt: this.card ? this.card.isLookedAt() : false,
    }
  }

  /** Zone level at a forklift-local floor point in metres (for LEAF). */
  levelAtLocal(x: number, z: number): number {
    return this.grid ? levelAt(this.grid, x, z) : -1
  }

  /** The marked point, forklift-local metres (for LEAF and the walk-in test). */
  getMarkedPoint(): { x: number; z: number } {
    return { x: this.marked.x, z: this.marked.z }
  }

  // ---- internals ----

  private recompute(): void {
    const t0 = Date.now()
    this.grid = computeBlindGrid(forkliftScene({ eyeHeight: this.eyeHeight, load: this.loadOn }), DEFAULT_GRID)
    this.lastComputeMs = Date.now() - t0
    this.writeTexture()
    if (this.zoneVisible) this.walkIn.setGrid(this.grid)
  }

  private buildTexture(): void {
    // One pixel per grid cell, so the texture always matches the engine's grid.
    const n = gridDims(DEFAULT_GRID).nx
    this.texture = ProceduralTextureProvider.createWithFormat(n, n, TextureFormat.RGBA8Unorm)
    this.texProvider = this.texture.control as ProceduralTextureProvider
    this.pixels = new Uint8Array(n * n * 4)
    const pass = this.zoneMaterial.mainPass
    pass.baseTex = this.texture
    // Nearest filtering keeps each 10 cm cell a crisp square.
    if (pass.samplers && pass.samplers.baseTex) pass.samplers.baseTex.filtering = FilteringMode.Nearest
    pass.twoSided = true
    // Alpha-blended so clear cells (alpha 0) vanish in Preview as well as on the additive display;
    // no depth write so the label and ring drawn on top never z-fight with it.
    pass.blendMode = BlendMode.Normal
    pass.depthWrite = false
  }

  /** One pixel per cell. Additive display: clear and occupied cells are black + alpha 0 = invisible. */
  private writeTexture(): void {
    const g = this.grid
    if (!g || !this.pixels || !this.texProvider) return
    const n = g.nx
    const px = this.pixels
    for (let iz = 0; iz < n; iz++) {
      for (let ix = 0; ix < n; ix++) {
        const lv = ix < g.nx && iz < g.nz ? g.levels[iz * g.nx + ix] : 0
        const o = (iz * n + ix) * 4
        if (lv === ZONE_RED) {
          px[o] = 255; px[o + 1] = 45; px[o + 2] = 35; px[o + 3] = 170
        } else if (lv === ZONE_AMBER) {
          px[o] = 255; px[o + 1] = 165; px[o + 2] = 0; px[o + 3] = 150
        } else if (lv === ZONE_FLOOR) {
          px[o] = 170; px[o + 1] = 160; px[o + 2] = 40; px[o + 3] = 110
        } else {
          px[o] = 0; px[o + 1] = 0; px[o + 2] = 0; px[o + 3] = 0
        }
      }
    }
    this.texProvider.setPixels(0, 0, n, n, px)
  }

  /** One quad covering the grid, 0.5 cm above the floor, UVs mapping cell (ix, iz) to pixel (ix, iz). */
  private buildZoneMesh(): void {
    const s = DEFAULT_GRID
    const x0 = s.centerX - s.sizeX / 2
    const x1 = s.centerX + s.sizeX / 2
    const z0 = s.centerZ - s.sizeZ / 2
    const z1 = s.centerZ + s.sizeZ / 2
    const y = 0.005
    const mb = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "normal", components: 3 },
      { name: "texture0", components: 2 },
    ])
    mb.topology = MeshTopology.Triangles
    mb.indexType = MeshIndexType.UInt16
    // prettier-ignore
    mb.appendVerticesInterleaved([
      x0, y, z0, 0, 1, 0, 0, 0,
      x0, y, z1, 0, 1, 0, 0, 1,
      x1, y, z1, 0, 1, 0, 1, 1,
      x1, y, z0, 0, 1, 0, 1, 0,
    ])
    mb.appendIndices([0, 1, 2, 0, 2, 3])
    mb.updateMesh()
    const rmv = this.zonePlane.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    rmv.mesh = mb.getMesh()
    rmv.mainMaterial = this.zoneMaterial
    this.zonePlane.getTransform().setLocalPosition(vec3.zero())
  }

  /** Ring (radius 25 cm) on the marked point: the middle of the red mast strip 3 m beyond the fork tips. */
  private placeMarkedRing(): void {
    const c = this.grid ? redStripCenterAt(this.grid, MARKED_POINT_Z) : null
    this.marked = c ? { x: c.x, z: c.z } : { x: 0.6, z: MARKED_POINT_Z }
    if (!this.markedRing) return
    const segs = 48
    const r0 = 0.2
    const r1 = 0.25
    const y = 0.008
    const mb = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "normal", components: 3 },
    ])
    mb.topology = MeshTopology.Triangles
    mb.indexType = MeshIndexType.UInt16
    const verts: number[] = []
    const idx: number[] = []
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      verts.push(ca * r0, y, sa * r0, 0, 1, 0, ca * r1, y, sa * r1, 0, 1, 0)
      const i0 = i * 2
      const i2 = ((i + 1) % segs) * 2
      idx.push(i0, i2, i0 + 1, i0 + 1, i2, i2 + 1)
    }
    mb.appendVerticesInterleaved(verts)
    mb.appendIndices(idx)
    mb.updateMesh()
    const rmv = this.markedRing.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    rmv.mesh = mb.getMesh()
    if (this.ringMaterial) {
      rmv.mainMaterial = this.ringMaterial
      this.ringMaterial.mainPass.twoSided = true
    }
    this.markedRing.getTransform().setLocalPosition(new vec3(this.marked.x, 0, this.marked.z))
  }

  private refreshCard(): void {
    if (!this.card || !this.grid) return
    this.card.setLabels(this.zoneVisible, this.driversEyes.isActive(), this.loadOn)
    const red = areaOfLevel(this.grid, ZONE_RED).toFixed(1)
    // Red area inside the 12 m × 12 m zone (the strips behind the mast continue beyond it).
    let status = "Red (standing adult hidden): " + red + " m²" + (this.loadOn ? " with the load" : "")
    if (this.loadOn && this.redBeforeM2 > 0) {
      status = "Red: " + this.redBeforeM2.toFixed(1) + " m² → " + this.redAfterM2.toFixed(1) + " m² with the load"
    }
    this.card.setStatus(status)
    this.card.showHeightCm(this.eyeHeight * 100)
  }
}

function round1(v: number): number {
  return Math.round(v * 10) / 10
}
