/**
 * The warehouse: textured floor, the forklift stand-in (the engine's own boxes, dressed), racks with
 * pallets, walls, lights, the blind-area plane, the marked point and a hi-vis worker figure.
 * Engine frame throughout: metres, +y up, +z toward the forks.
 */
import * as THREE from "three"
import { BlindGrid } from "../../Assets/Scripts/core/blindGrid"
import { DEFAULT_GRID, forkliftParts, loadBox } from "../../Assets/Scripts/core/forklift"
import { AABB, ZONE_AMBER, ZONE_FLOOR, ZONE_RED } from "../../Assets/Scripts/core/types"
import * as tex from "./textures"

export interface World {
  floor: THREE.Mesh
  loadMesh: THREE.Object3D
  zone: THREE.Mesh
  paintZone(grid: BlindGrid): void
  setMarked(x: number, z: number): void
  you: THREE.Group
  update(t: number, standingIn: number, still?: boolean): void
}

function std(opts: THREE.MeshStandardMaterialParameters) {
  return new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.05, ...opts })
}

function sizeOf(b: AABB) {
  return new THREE.Vector3(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z)
}
function centreOf(b: AABB) {
  return new THREE.Vector3((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2)
}

function textLabel(text: string, worldHeight: number, fg = "#ffffff", bg = "rgba(18,18,18,0.82)", alwaysOnTop = true): THREE.Sprite {
  const c = document.createElement("canvas")
  const ctx = c.getContext("2d")!
  const font = "700 60px 'Atkinson Hyperlegible', system-ui, sans-serif"
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width) + 64
  c.width = w
  c.height = 100
  ctx.font = font
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(0, 0, w, 100, 50)
  ctx.fill()
  ctx.fillStyle = fg
  ctx.textBaseline = "middle"
  ctx.fillText(text, 32, 53)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: !alwaysOnTop, transparent: true }))
  s.scale.set((worldHeight * w) / 100, worldHeight, 1)
  s.renderOrder = 10
  return s
}

export function buildWorld(scene: THREE.Scene, renderer: THREE.WebGLRenderer): World {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  scene.background = new THREE.Color(0xe9e4de)
  scene.fog = new THREE.Fog(0xe9e4de, 15, 32)

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0x8a8178, 1.25))
  const key = new THREE.DirectionalLight(0xfff3e0, 2.4)
  key.position.set(5, 11, -4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -9
  key.shadow.camera.right = 9
  key.shadow.camera.top = 9
  key.shadow.camera.bottom = -9
  key.shadow.camera.far = 30
  key.shadow.bias = -0.0012
  key.shadow.normalBias = 0.06
  scene.add(key)
  const fill = new THREE.DirectionalLight(0x9fc4ff, 0.5)
  fill.position.set(-6, 5, 7)
  scene.add(fill)

  // ---------- floor ----------
  const floorMap = tex.floorTexture()
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), std({ map: floorMap, roughness: 0.92 }))
  floor.receiveShadow = true
  scene.add(floor)
  // Darker concrete beyond the textured area, out to the walls.
  const apron = new THREE.Mesh(new THREE.RingGeometry(16.9, 40, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), std({ color: 0xb8b2aa }))
  apron.position.y = -0.002
  scene.add(apron)
  const apronSq = new THREE.Mesh(new THREE.PlaneGeometry(34, 34).rotateX(-Math.PI / 2), std({ color: 0xb8b2aa }))
  apronSq.position.y = -0.004
  scene.add(apronSq)

  // ---------- walls (far, fogged: a sense of place) ----------
  const wallMat = std({ map: tex.corrugatedTexture(), roughness: 0.6, metalness: 0.3, side: THREE.BackSide })
  const walls = new THREE.Mesh(new THREE.BoxGeometry(30, 9, 30), wallMat)
  walls.position.y = 4.45 // bottom face 5 cm under the floor, or it z-fights with it
  scene.add(walls)
  // Ceiling light bars.
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xf6f3e8 })
  for (let x = -9; x <= 9; x += 6) {
    for (let z = -9; z <= 9; z += 6) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.25), lightMat)
      bar.position.set(x, 8.6, z)
      scene.add(bar)
    }
  }

  // ---------- forklift stand-in: the engine's boxes, dressed ----------
  const truck = new THREE.Group()
  const yellow = std({ map: tex.paintTexture("#f2c31d", 1, 0.3), roughness: 0.55 })
  const steel = std({ map: tex.paintTexture("#7d838c", 2, 0.2), roughness: 0.45, metalness: 0.55 })
  const darkSteel = std({ color: 0x2b2e33, roughness: 0.5, metalness: 0.6 })
  const guardMat = std({ color: 0x3d424a, roughness: 0.5, metalness: 0.4 })
  const chrome = std({ color: 0xd0d4da, roughness: 0.2, metalness: 0.95 })
  const seat = std({ color: 0x22252a, roughness: 0.9 })
  const hazard = std({ map: tex.hazardTexture(), roughness: 0.6 })
  const decalA = std({ map: tex.decalTexture("5000 LB", "RATED CAPACITY · STAND-IN"), roughness: 0.55 })
  const decalB = decalA.clone()
  decalB.map = decalA.map!.clone()
  decalB.map.wrapS = THREE.RepeatWrapping
  decalB.map.repeat.x = -1 // the -x face reads mirrored otherwise
  decalB.map.needsUpdate = true

  const matFor = (name: string): THREE.Material | THREE.Material[] => {
    if (name === "counterweight") return [yellow, yellow, yellow, darkSteel, yellow, hazard] // -z face = rear
    if (name === "body") return [decalB, decalA, yellow, darkSteel, yellow, yellow]
    if (name === "seatBack") return seat
    if (name.startsWith("guard")) return guardMat
    if (name === "liftCylinder") return chrome
    if (name.startsWith("mast")) return steel
    return darkSteel // carriage, forks
  }
  for (const p of forkliftParts()) {
    const s = sizeOf(p)
    const m = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), matFor(p.name))
    m.position.copy(centreOf(p))
    m.castShadow = true
    m.receiveShadow = true
    truck.add(m)
  }
  // Decoration only (not occluders): tyres, seat cushion, steering wheel, amber beacon.
  const tyreMat = std({ color: 0x151515, roughness: 0.95 })
  const hubMat = std({ color: 0x9aa0a8, roughness: 0.4, metalness: 0.7 })
  const tyre = (x: number, z: number, r: number) => {
    const g = new THREE.Group()
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24, 28).rotateZ(Math.PI / 2), tyreMat)
    const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.25, 20).rotateZ(Math.PI / 2), hubMat)
    g.add(t, h)
    g.position.set(x, r, z)
    t.castShadow = true
    truck.add(g)
  }
  tyre(0.5, 0.55, 0.33)
  tyre(-0.5, 0.55, 0.33)
  tyre(0.5, -0.85, 0.26)
  tyre(-0.5, -0.85, 0.26)
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.42), seat)
  cushion.position.set(0, 1.05, -0.28)
  truck.add(cushion)
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), seat)
  wheel.position.set(0, 1.35, 0.2)
  wheel.rotation.x = -0.9
  truck.add(wheel)
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xff9a1a, emissive: 0xff7a00, emissiveIntensity: 1.5 })
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 16), beaconMat)
  beacon.position.set(0.4, 2.16, -0.6)
  truck.add(beacon)
  scene.add(truck)

  const label = textLabel("Forklift (stand-in)", 0.26)
  label.position.set(0, 2.7, 0)
  scene.add(label)

  // ---------- pallet load (stretch: Load on forks) ----------
  const lb = loadBox()
  const loadMesh = new THREE.Group()
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(sizeOf(lb).x, 0.14, sizeOf(lb).z), std({ map: tex.woodTexture() }))
  pallet.position.set(centreOf(lb).x, lb.min.y + 0.07, centreOf(lb).z)
  pallet.castShadow = true
  loadMesh.add(pallet)
  const stackH = lb.max.y - lb.min.y - 0.14
  const rows = 3
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 2; k++) {
        const bw = sizeOf(lb).x / 2 - 0.01
        const bd = sizeOf(lb).z / 2 - 0.01
        const bh = stackH / rows - 0.01
        const box = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), std({ map: tex.cardboardTexture(40 + i * 4 + j * 2 + k), roughness: 0.9 }))
        box.position.set(lb.min.x + bw / 2 + j * (bw + 0.01), lb.min.y + 0.14 + bh / 2 + i * (bh + 0.01), lb.min.z + bd / 2 + k * (bd + 0.01))
        box.castShadow = true
        box.receiveShadow = true
        loadMesh.add(box)
      }
    }
  }
  loadMesh.visible = false
  scene.add(loadMesh)

  // ---------- racks with pallets (context only, not occluders) ----------
  const upr = std({ color: 0x3d7bd9, roughness: 0.5, metalness: 0.3 })
  const beam = std({ color: 0xff7a1f, roughness: 0.5, metalness: 0.2 })
  const deck = std({ color: 0x8c939c, roughness: 0.6, metalness: 0.4 })
  const wood = std({ map: tex.woodTexture() })
  let seed = 60
  const rack = (cx: number, cz: number) => {
    const g = new THREE.Group()
    for (const [dx, dz] of [[-0.51, -1.31], [0.51, -1.31], [-0.51, 1.31], [0.51, 1.31]]) {
      const u = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3, 0.08), upr)
      u.position.set(dx, 1.5, dz)
      u.castShadow = true
      g.add(u)
    }
    ;[0.15, 1.5, 2.8].forEach((h, level) => {
      for (const dx of [-0.51, 0.51]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 2.54), beam)
        b.position.set(dx, h, 0)
        b.castShadow = true
        g.add(b)
      }
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.03, 2.54), deck)
      d.position.set(0, h + 0.075, 0)
      d.receiveShadow = true
      g.add(d)
      for (const pz of [-0.64, 0.64]) {
        if (level === 2 && pz > 0) continue // leave one top bay empty
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 1.1), wood)
        p.position.set(0, h + 0.15, pz)
        p.castShadow = true
        g.add(p)
        const bh = level === 2 ? 0.45 : 0.9
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.84, bh, 1.0), std({ map: tex.cardboardTexture(seed++), roughness: 0.9 }))
        c.position.set(0, h + 0.21 + bh / 2, pz)
        c.castShadow = true
        c.receiveShadow = true
        g.add(c)
      }
    })
    g.position.set(cx, 0, cz)
    scene.add(g)
  }
  rack(4.6, -1.8)
  rack(4.6, 1.3)

  // ---------- the blind area: one plane, one pixel per 10 cm cell ----------
  const N = Math.round(DEFAULT_GRID.sizeX / DEFAULT_GRID.cell)
  const zoneData = new Uint8Array(N * N * 4)
  const zoneTex = new THREE.DataTexture(zoneData, N, N, THREE.RGBAFormat)
  zoneTex.magFilter = THREE.NearestFilter
  zoneTex.minFilter = THREE.NearestFilter
  zoneTex.colorSpace = THREE.SRGBColorSpace
  const zoneMat = new THREE.MeshBasicMaterial({ map: zoneTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  const zone = new THREE.Mesh(new THREE.PlaneGeometry(DEFAULT_GRID.sizeX, DEFAULT_GRID.sizeZ).rotateX(-Math.PI / 2), zoneMat)
  zone.position.set(DEFAULT_GRID.centerX, 0.012, DEFAULT_GRID.centerZ)
  zone.renderOrder = 1
  scene.add(zone)
  const COLOURS: Record<number, [number, number, number, number]> = {
    [ZONE_RED]: [255, 59, 47, 205],
    [ZONE_AMBER]: [255, 162, 26, 195],
    [ZONE_FLOOR]: [196, 168, 18, 150],
  }
  const paintZone = (grid: BlindGrid) => {
    // After rotateX(-90°) the plane's v axis runs toward -z: texture row r holds grid row nz-1-r.
    for (let r = 0; r < N; r++) {
      const iz = N - 1 - r
      for (let ix = 0; ix < N; ix++) {
        const c = COLOURS[grid.levels[iz * grid.nx + ix]]
        const o = (r * N + ix) * 4
        zoneData[o] = c ? c[0] : 0
        zoneData[o + 1] = c ? c[1] : 0
        zoneData[o + 2] = c ? c[2] : 0
        zoneData[o + 3] = c ? c[3] : 0
      }
    }
    zoneTex.needsUpdate = true
  }

  // ---------- marked point ----------
  const marked = new THREE.Group()
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8cf3ff, side: THREE.DoubleSide, toneMapped: false }))
  ring.position.y = 0.02
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex.glowTexture("rgba(140,243,255,0.55)"), transparent: true, depthWrite: false, toneMapped: false }))
  glow.position.y = 0.015
  // Depth-tested so the mast hides it from the driver's seat, exactly like the spot itself.
  const tag = textLabel("STAND HERE", 0.16, "#121212", "rgba(140,243,255,0.95)", false)
  tag.position.y = 0.55
  marked.add(glow, ring, tag)
  scene.add(marked)

  // ---------- "you": a worker in a hi-vis vest ----------
  const you = new THREE.Group()
  const skin = std({ color: 0xc89b7b })
  const trousers = std({ color: 0x2f3542 })
  const vest = std({ map: tex.hiVisTexture() })
  const hat = std({ color: 0xffd23f, roughness: 0.4 })
  for (const dx of [-0.1, 0.1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.7, 4, 10), trousers)
    leg.position.set(dx, 0.43, 0)
    leg.castShadow = true
    you.add(leg)
  }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.42, 4, 14), vest)
  torso.position.y = 1.12
  torso.castShadow = true
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), skin)
  head.position.y = 1.56
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hat)
  helmet.position.y = 1.6
  you.add(torso, head, helmet)
  scene.add(you)

  return {
    floor,
    loadMesh,
    zone,
    paintZone,
    setMarked(x, z) {
      marked.position.set(x, 0, z)
    },
    you,
    update(t, standingIn, still = false) {
      if (still) {
        // prefers-reduced-motion: no pulsing, bobbing or blinking.
        zoneMat.opacity = 1
        ring.scale.set(1, 1, 1)
        tag.position.y = 0.55
        beaconMat.emissiveIntensity = 1.2
        return
      }
      // Red cells breathe gently; faster while you stand in red or amber.
      const speed = standingIn >= ZONE_AMBER ? 6 : 2
      zoneMat.opacity = 0.86 + 0.14 * Math.sin(t * speed)
      const s = 1 + 0.08 * Math.sin(t * 3)
      ring.scale.set(s, 1, s)
      tag.position.y = 0.55 + 0.04 * Math.sin(t * 2)
      beaconMat.emissiveIntensity = Math.sin(t * 8) > 0 ? 2.2 : 0.3
    },
  }
}
