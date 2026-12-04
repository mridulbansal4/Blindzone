/**
 * BlindZone web explorer.
 *
 * The blind-area maths is NOT re-implemented here: it is the same pure-TypeScript engine the Lens
 * uses, imported from ../../Assets/Scripts/core. The scene uses the engine's frame directly:
 * metres, origin on the floor at the centre of the truck, +y up, +z toward the forks.
 */
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { BlindGrid, areaOfLevel, computeBlindGrid, levelAt, redStripCenterAt } from "../../Assets/Scripts/core/blindGrid"
import { headlineFor, shouldChime, whereRelative } from "../../Assets/Scripts/core/describe"
import { DEFAULT_GRID, FORKLIFT, MARKED_POINT_Z, eyePoint, forkliftParts, forkliftScene, loadBox } from "../../Assets/Scripts/core/forklift"
import { AABB, ZONE_AMBER, ZONE_CLEAR, ZONE_FLOOR, ZONE_OCCUPIED, ZONE_RED } from "../../Assets/Scripts/core/types"

// ---------- DOM ----------
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>("scene")
const ui = {
  panel: $("panel"),
  collapse: $<HTMLButtonElement>("collapse"),
  modeOrbit: $<HTMLButtonElement>("modeOrbit"),
  modeWalk: $<HTMLButtonElement>("modeWalk"),
  zone: $<HTMLButtonElement>("btnZone"),
  marked: $<HTMLButtonElement>("btnMarked"),
  eyes: $<HTMLButtonElement>("btnEyes"),
  load: $<HTMLButtonElement>("btnLoad"),
  eye: $<HTMLInputElement>("eye"),
  eyeVal: $("eyeVal"),
  aRed: $("aRed"),
  aAmber: $("aAmber"),
  aFloor: $("aFloor"),
  delta: $("delta"),
  hint: $("hint"),
  toast: $("toast"),
  toastHead: $("toastHead"),
  toastWhere: $("toastWhere"),
}

// ---------- state ----------
const WALK_EYE = 1.6 // m, a standing adult
const state = {
  zoneOn: true,
  loadOn: false,
  eyeHeight: FORKLIFT.eyeHeightDefault,
  mode: "orbit" as "orbit" | "walk",
  driver: false,
  // The walker starts where the Lens user does: 3 m from the truck's side, facing it, forks to the right.
  walker: { x: -3, z: 0, yaw: -Math.PI / 2, pitch: -0.25 },
  prevLevel: ZONE_CLEAR,
}
let grid: BlindGrid = computeBlindGrid(forkliftScene({ eyeHeight: state.eyeHeight, load: false }), DEFAULT_GRID)

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x0e1013)
scene.fog = new THREE.Fog(0x0e1013, 18, 40)

const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 200)
camera.position.set(-8.5, 8, -5.5)
const orbit = new OrbitControls(camera, canvas)
orbit.target.set(0.4, 0, 2.2)
orbit.enableDamping = true
orbit.maxPolarAngle = Math.PI * 0.48
orbit.minDistance = 3
orbit.maxDistance = 25

scene.add(new THREE.HemisphereLight(0xffffff, 0x30343c, 1.4))
const sun = new THREE.DirectionalLight(0xffffff, 1.8)
sun.position.set(4, 10, -6)
scene.add(sun)

// Floor + grid
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0x1c1f25, roughness: 1 }),
)
scene.add(floor)
const gridHelper = new THREE.GridHelper(40, 40, 0x2c313a, 0x23272e)
gridHelper.position.y = 0.002
scene.add(gridHelper)

// ---------- forklift stand-in: the engine's own boxes ----------
const partColour: Record<string, number> = {
  counterweight: 0xffd23f,
  body: 0xffd23f,
  seatBack: 0x8c939c,
  palletLoad: 0xd9b27c,
}
function boxMesh(b: AABB, colour: number): THREE.Mesh {
  const size = new THREE.Vector3(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z)
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(size.x, size.y, size.z),
    new THREE.MeshStandardMaterial({ color: colour, roughness: 0.7, metalness: 0.05 }),
  )
  m.position.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2)
  return m
}
const truck = new THREE.Group()
for (const p of forkliftParts()) {
  const c = partColour[p.name] ?? (p.name.startsWith("guard") ? 0xb3bcc8 : 0xd5d9df)
  truck.add(boxMesh(p, c))
}
scene.add(truck)
const loadMesh = boxMesh(loadBox(), partColour.palletLoad)
loadMesh.visible = false
scene.add(loadMesh)

// Two pallet racks behind the truck, same layout as the Lens scene (context only; not occluders).
function rack(cx: number, cz: number) {
  const g = new THREE.Group()
  const upr = new THREE.MeshStandardMaterial({ color: 0x6fa8ff })
  const beam = new THREE.MeshStandardMaterial({ color: 0xff8a33 })
  for (const [dx, dz] of [[-0.51, -1.31], [0.51, -1.31], [-0.51, 1.31], [0.51, 1.31]]) {
    const u = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3, 0.08), upr)
    u.position.set(dx, 1.5, dz)
    g.add(u)
  }
  for (const h of [0.15, 1.5, 2.8]) {
    for (const dx of [-0.51, 0.51]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 2.54), beam)
      b.position.set(dx, h, 0)
      g.add(b)
    }
  }
  g.position.set(cx, 0, cz)
  scene.add(g)
}
rack(4.6, -1.8)
rack(4.6, 1.3)

// Floating label, like the Lens.
function textSprite(text: string, worldHeight: number): THREE.Sprite {
  const c = document.createElement("canvas")
  const ctx = c.getContext("2d")!
  const font = "700 64px 'Atkinson Hyperlegible', system-ui, sans-serif"
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width) + 48
  c.width = w
  c.height = 96
  ctx.font = font
  ctx.fillStyle = "rgba(14,16,19,0.75)"
  ctx.beginPath()
  ctx.roundRect(0, 0, w, 96, 24)
  ctx.fill()
  ctx.fillStyle = "#eef0f3"
  ctx.textBaseline = "middle"
  ctx.fillText(text, 24, 50)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }))
  s.scale.set((worldHeight * w) / 96, worldHeight, 1)
  return s
}
const truckLabel = textSprite("Forklift (stand-in)", 0.28)
truckLabel.position.set(0, 2.65, 0)
scene.add(truckLabel)

// ---------- the blind area: one floor plane, one pixel per 10 cm cell ----------
const N = grid.nx
const zoneData = new Uint8Array(N * N * 4)
const zoneTex = new THREE.DataTexture(zoneData, N, N, THREE.RGBAFormat)
zoneTex.magFilter = THREE.NearestFilter
zoneTex.minFilter = THREE.NearestFilter
zoneTex.colorSpace = THREE.SRGBColorSpace
const zone = new THREE.Mesh(
  new THREE.PlaneGeometry(DEFAULT_GRID.sizeX, DEFAULT_GRID.sizeZ).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ map: zoneTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
)
zone.position.set(DEFAULT_GRID.centerX, 0.012, DEFAULT_GRID.centerZ)
scene.add(zone)

const COLOURS: Record<number, [number, number, number, number]> = {
  [ZONE_RED]: [255, 59, 47, 200],
  [ZONE_AMBER]: [255, 162, 26, 190],
  [ZONE_FLOOR]: [201, 185, 58, 130],
}
function paintZone() {
  // After rotateX(-90°) the plane's v axis runs toward -z, so texture row r holds grid row nz-1-r.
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

// Marked "stand here" point: middle of the red mast strip 3 m beyond the fork tips (as in the Lens).
const marked = redStripCenterAt(grid, MARKED_POINT_Z) ?? { x: 0.6, z: MARKED_POINT_Z }
const ring = new THREE.Mesh(
  new THREE.RingGeometry(0.2, 0.25, 48).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0x8cf3ff, side: THREE.DoubleSide }),
)
ring.position.set(marked.x, 0.02, marked.z)
scene.add(ring)

// "You": a simple figure for the overview.
const you = new THREE.Group()
const youMat = new THREE.MeshStandardMaterial({ color: 0x8cf3ff, roughness: 0.6 })
const youBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.1, 4, 12), youMat)
youBody.position.y = 0.75
const youHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), youMat)
youHead.position.y = 1.55
you.add(youBody, youHead)
scene.add(you)

// ---------- recompute (same call the Lens makes) ----------
function recompute() {
  grid = computeBlindGrid(forkliftScene({ eyeHeight: state.eyeHeight, load: state.loadOn }), DEFAULT_GRID)
  paintZone()
  ui.aRed.textContent = areaOfLevel(grid, ZONE_RED).toFixed(1) + " m²"
  ui.aAmber.textContent = areaOfLevel(grid, ZONE_AMBER).toFixed(1) + " m²"
  ui.aFloor.textContent = areaOfLevel(grid, ZONE_FLOOR).toFixed(1) + " m²"
}

// ---------- chime (WebAudio, two soft bells: E6 then C6) ----------
let audio: AudioContext | null = null
function chime() {
  try {
    audio ??= new AudioContext()
    const t0 = audio.currentTime
    for (const [f, dt] of [[1318.5, 0], [1046.5, 0.16]] as const) {
      const o = audio.createOscillator()
      const g = audio.createGain()
      o.type = "sine"
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t0 + dt)
      g.gain.exponentialRampToValueAtTime(0.25, t0 + dt + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.55)
      o.connect(g).connect(audio.destination)
      o.start(t0 + dt)
      o.stop(t0 + dt + 0.6)
    }
  } catch {
    /* audio is optional */
  }
}

// ---------- modes ----------
function setMode(m: "orbit" | "walk") {
  state.mode = m
  if (state.driver) exitDriver()
  ui.modeOrbit.classList.toggle("is-on", m === "orbit")
  ui.modeWalk.classList.toggle("is-on", m === "walk")
  ui.modeOrbit.setAttribute("aria-pressed", String(m === "orbit"))
  ui.modeWalk.setAttribute("aria-pressed", String(m === "walk"))
  orbit.enabled = m === "orbit"
  you.visible = m === "orbit"
  updateHint()
}

let savedOrbit: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null
let savedMode: "orbit" | "walk" = "orbit"
const driverLook = { yaw: Math.PI, pitch: -0.22 }
function enterDriver() {
  savedMode = state.mode
  savedOrbit = { pos: camera.position.clone(), target: orbit.target.clone() }
  state.driver = true
  driverLook.yaw = Math.PI // facing +z, along the forks
  driverLook.pitch = -0.22
  orbit.enabled = false
  you.visible = true // you can see where you were standing
  ui.eyes.textContent = "Back to my spot"
  ui.eyes.setAttribute("aria-pressed", "true")
  updateHint()
}
function exitDriver() {
  state.driver = false
  ui.eyes.textContent = "Driver's eyes"
  ui.eyes.setAttribute("aria-pressed", "false")
  if (savedMode === "orbit" && savedOrbit) {
    camera.position.copy(savedOrbit.pos)
    orbit.target.copy(savedOrbit.target)
  }
  orbit.enabled = state.mode === "orbit"
  you.visible = state.mode === "orbit"
  updateHint()
}

function updateHint() {
  ui.hint.textContent = state.driver
    ? "You're in the driver's seat (eye " + Math.round(state.eyeHeight * 100) + " cm). Drag to look around. The red strips sit right behind the mast and guard posts."
    : state.mode === "walk"
      ? "Drag to look. WASD or arrow keys to walk, or click the floor to walk there."
      : "Drag to orbit, scroll or pinch to zoom. Switch to Walk to stand in the zone."
}

// ---------- input ----------
const keys = new Set<string>()
window.addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).tagName === "INPUT") return
  keys.add(e.key.toLowerCase())
})
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()))

let drag: { x: number; y: number; moved: number } | null = null
let walkTarget: { x: number; z: number } | null = null
canvas.addEventListener("pointerdown", (e) => {
  drag = { x: e.clientX, y: e.clientY, moved: 0 }
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener("pointermove", (e) => {
  if (!drag) return
  const dx = e.clientX - drag.x
  const dy = e.clientY - drag.y
  drag.x = e.clientX
  drag.y = e.clientY
  drag.moved += Math.abs(dx) + Math.abs(dy)
  const look = state.driver ? driverLook : state.mode === "walk" ? state.walker : null
  if (!look) return
  look.yaw -= dx * 0.004
  look.pitch = Math.max(-1.35, Math.min(1.2, look.pitch - dy * 0.004))
})
canvas.addEventListener("pointerup", (e) => {
  const wasTap = drag !== null && drag.moved < 6
  drag = null
  if (!wasTap || state.mode !== "walk" || state.driver) return
  // Tap/click the floor to walk there.
  const ndc = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
  const ray = new THREE.Raycaster()
  ray.setFromCamera(ndc, camera)
  const hit = ray.intersectObject(floor)[0]
  if (hit) walkTarget = { x: hit.point.x, z: hit.point.z }
})

// Don't walk through the truck (or the load): those cells are "occupied" in the engine grid.
function canStand(x: number, z: number): boolean {
  return levelAt(grid, x, z) !== ZONE_OCCUPIED
}

function moveWalker(dx: number, dz: number) {
  const w = state.walker
  const nx = w.x + dx
  const nz = w.z + dz
  if (canStand(nx, nz)) {
    w.x = nx
    w.z = nz
  } else if (canStand(nx, w.z)) w.x = nx
  else if (canStand(w.x, nz)) w.z = nz
}

// ---------- UI wiring ----------
ui.collapse.addEventListener("click", () => {
  const c = ui.panel.classList.toggle("is-collapsed")
  ui.collapse.textContent = c ? "+" : "–"
  ui.collapse.setAttribute("aria-expanded", String(!c))
  resize()
})
ui.modeOrbit.addEventListener("click", () => setMode("orbit"))
ui.modeWalk.addEventListener("click", () => setMode("walk"))
ui.zone.addEventListener("click", () => {
  state.zoneOn = !state.zoneOn
  zone.visible = state.zoneOn
  ui.zone.textContent = state.zoneOn ? "Hide blind area" : "Show blind area"
  ui.zone.setAttribute("aria-pressed", String(state.zoneOn))
})
ui.marked.addEventListener("click", () => {
  setMode("walk")
  state.walker.x = marked.x
  state.walker.z = marked.z
  state.walker.yaw = Math.atan2(marked.x, marked.z) // face the truck (forward = (-sin yaw, -cos yaw))
  state.walker.pitch = -0.45
  walkTarget = null
})
ui.eyes.addEventListener("click", () => (state.driver ? exitDriver() : enterDriver()))
ui.load.addEventListener("click", () => {
  const before = areaOfLevel(grid, ZONE_RED)
  state.loadOn = !state.loadOn
  loadMesh.visible = state.loadOn
  recompute()
  const after = areaOfLevel(grid, ZONE_RED)
  ui.load.textContent = state.loadOn ? "Take load off" : "Load on forks"
  ui.load.setAttribute("aria-pressed", String(state.loadOn))
  ui.delta.hidden = false
  ui.delta.textContent = "Red area " + before.toFixed(1) + " → " + after.toFixed(1) + " m²" + (state.loadOn ? " with a 1.8 m load on the forks." : " without the load.")
})
let eyeTimer = 0
ui.eye.addEventListener("input", () => {
  state.eyeHeight = Number(ui.eye.value) / 100
  ui.eyeVal.textContent = ui.eye.value + " cm"
  window.clearTimeout(eyeTimer)
  eyeTimer = window.setTimeout(() => {
    recompute()
    updateHint()
  }, 40)
})

// ---------- frame loop ----------
const clock = new THREE.Clock()
const euler = new THREE.Euler(0, 0, 0, "YXZ")
function resize() {
  const w = window.innerWidth
  const h = window.innerHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  // On phones the panel is a bottom sheet: widen the view and centre the scene in the space above it.
  const narrow = w <= 640
  camera.fov = narrow ? 72 : 60
  const sheet = narrow && !ui.panel.classList.contains("is-collapsed") ? ui.panel.getBoundingClientRect().height : 0
  if (sheet > 0) camera.setViewOffset(w, h, 0, sheet / 2, w, h)
  else camera.clearViewOffset()
  camera.updateProjectionMatrix()
}
window.addEventListener("resize", resize)

function showToast(level: number, x: number, z: number) {
  const head = headlineFor(level)
  if (!head || !state.zoneOn) {
    ui.toast.hidden = true
    return
  }
  ui.toast.hidden = false
  ui.toast.dataset.level = String(level)
  ui.toastHead.textContent = head
  ui.toastWhere.textContent = whereRelative(x, z)
}

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05)
  const w = state.walker

  if (state.mode === "walk" && !state.driver) {
    const speed = 1.6 * dt
    const fx = -Math.sin(w.yaw)
    const fz = -Math.cos(w.yaw)
    let mx = 0
    let mz = 0
    if (keys.has("w") || keys.has("arrowup")) { mx += fx; mz += fz }
    if (keys.has("s") || keys.has("arrowdown")) { mx -= fx; mz -= fz }
    if (keys.has("a") || keys.has("arrowleft")) { mx += fz; mz -= fx }
    if (keys.has("d") || keys.has("arrowright")) { mx -= fz; mz += fx }
    if (mx || mz) {
      walkTarget = null
      const l = Math.hypot(mx, mz)
      moveWalker((mx / l) * speed, (mz / l) * speed)
    } else if (walkTarget) {
      const ddx = walkTarget.x - w.x
      const ddz = walkTarget.z - w.z
      const d = Math.hypot(ddx, ddz)
      if (d < 0.02) walkTarget = null
      else {
        const step = Math.min(d, 1.4 * dt)
        const bx = w.x
        const bz = w.z
        moveWalker((ddx / d) * step, (ddz / d) * step)
        if (w.x === bx && w.z === bz) walkTarget = null // blocked by the truck
      }
    }
  }

  // Camera
  if (state.driver) {
    const e = eyePoint(state.eyeHeight)
    camera.position.set(e.x, e.y, e.z)
    euler.set(driverLook.pitch, driverLook.yaw, 0)
    camera.quaternion.setFromEuler(euler)
  } else if (state.mode === "walk") {
    camera.position.set(w.x, WALK_EYE, w.z)
    euler.set(w.pitch, w.yaw, 0)
    camera.quaternion.setFromEuler(euler)
  } else {
    orbit.update()
  }
  you.position.set(w.x, 0, w.z)

  // Walk-in: the engine decides the level, the label and whether to chime.
  let level = state.zoneOn ? levelAt(grid, w.x, w.z) : ZONE_CLEAR
  if (level === ZONE_OCCUPIED) level = ZONE_CLEAR
  if (!state.driver && shouldChime(state.prevLevel, level)) chime()
  state.prevLevel = level
  if (state.driver) ui.toast.hidden = true
  else showToast(level, w.x, w.z)

  renderer.render(scene, camera)
  requestAnimationFrame(tick)
}

recompute()
setMode("orbit")
resize()
requestAnimationFrame(tick)
