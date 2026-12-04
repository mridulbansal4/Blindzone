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
import { DEFAULT_GRID, FORKLIFT, MARKED_POINT_Z, eyePoint, forkliftScene } from "../../Assets/Scripts/core/forklift"
import { ZONE_AMBER, ZONE_CLEAR, ZONE_FLOOR, ZONE_OCCUPIED, ZONE_RED } from "../../Assets/Scripts/core/types"
import { buildWorld } from "./world"

// ---------- DOM ----------
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>("scene")
const ui = {
  hero: $("hero"),
  startTour: $<HTMLButtonElement>("startTour"),
  explore: $<HTMLButtonElement>("explore"),
  openTour: $<HTMLButtonElement>("openTour"),
  openHelp: $<HTMLButtonElement>("openHelp"),
  help: $<HTMLDialogElement>("help"),
  tour: $("tour"),
  tourDots: $("tourDots"),
  tourStep: $("tourStep"),
  tourTitle: $("tourTitle"),
  tourBody: $("tourBody"),
  tourBack: $<HTMLButtonElement>("tourBack"),
  tourNext: $<HTMLButtonElement>("tourNext"),
  tourSkip: $<HTMLButtonElement>("tourSkip"),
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
  joy: $("joy"),
  joyNub: $("joyNub"),
}
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const touch = window.matchMedia("(pointer: coarse)").matches

// ---------- state ----------
const WALK_EYE = 1.6 // m, a standing adult
type Phase = "hero" | "tour" | "explore"
const state = {
  phase: "hero" as Phase,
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
const marked = redStripCenterAt(grid, MARKED_POINT_Z) ?? { x: 0.6, z: MARKED_POINT_Z }

// ---------- renderer, camera, world ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 200)
const orbit = new OrbitControls(camera, canvas)
orbit.enableDamping = true
orbit.maxPolarAngle = Math.PI * 0.47
orbit.minDistance = 2.5
orbit.maxDistance = 22
orbit.autoRotateSpeed = 0.6
const world = buildWorld(scene, renderer)
world.setMarked(marked.x, marked.z)

// Camera poses (engine frame).
const POSE = {
  hero: { pos: new THREE.Vector3(-7.5, 6.5, -6.5), target: new THREE.Vector3(0.3, 0.6, 1.6) },
  truck: { pos: new THREE.Vector3(-4.6, 2.9, -4.0), target: new THREE.Vector3(0, 1.0, 0.3) },
  zone: { pos: new THREE.Vector3(-8.2, 9.2, -3.2), target: new THREE.Vector3(0.3, 0, 2.6) },
  load: { pos: new THREE.Vector3(-6.2, 6.6, -0.2), target: new THREE.Vector3(0, 0.3, 3.4) },
}
camera.position.copy(POSE.hero.pos)
orbit.target.copy(POSE.hero.target)

type Fly = { fromPos: THREE.Vector3; fromT: THREE.Vector3; toPos: THREE.Vector3; toT: THREE.Vector3; t: number; dur: number }
let fly: Fly | null = null
function flyTo(p: { pos: THREE.Vector3; target: THREE.Vector3 }, dur = 1.3) {
  if (reducedMotion) {
    camera.position.copy(p.pos)
    orbit.target.copy(p.target)
    fly = null
    return
  }
  fly = { fromPos: camera.position.clone(), fromT: orbit.target.clone(), toPos: p.pos.clone(), toT: p.target.clone(), t: 0, dur }
}

// ---------- engine ----------
function recompute() {
  grid = computeBlindGrid(forkliftScene({ eyeHeight: state.eyeHeight, load: state.loadOn }), DEFAULT_GRID)
  world.paintZone(grid)
  ui.aRed.textContent = areaOfLevel(grid, ZONE_RED).toFixed(1) + " m²"
  ui.aAmber.textContent = areaOfLevel(grid, ZONE_AMBER).toFixed(1) + " m²"
  ui.aFloor.textContent = areaOfLevel(grid, ZONE_FLOOR).toFixed(1) + " m²"
}
function redWith(load: boolean): number {
  return areaOfLevel(computeBlindGrid(forkliftScene({ eyeHeight: state.eyeHeight, load }), DEFAULT_GRID), ZONE_RED)
}

// ---------- chime (WebAudio: two soft bells, E6 then C6, like the Lens) ----------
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
      g.gain.exponentialRampToValueAtTime(0.22, t0 + dt + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.6)
      o.connect(g).connect(audio.destination)
      o.start(t0 + dt)
      o.stop(t0 + dt + 0.65)
    }
  } catch {
    /* audio is optional */
  }
}

// ---------- modes ----------
const driverLook = { yaw: Math.PI, pitch: -0.22 }
let savedOrbit: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null
let savedMode: "orbit" | "walk" = "orbit"
let walkTarget: { x: number; z: number } | null = null

function setMode(m: "orbit" | "walk") {
  if (state.driver) exitDriver()
  state.mode = m
  ui.modeOrbit.classList.toggle("is-on", m === "orbit")
  ui.modeWalk.classList.toggle("is-on", m === "walk")
  ui.modeOrbit.setAttribute("aria-pressed", String(m === "orbit"))
  ui.modeWalk.setAttribute("aria-pressed", String(m === "walk"))
  orbit.enabled = m === "orbit" && state.phase === "explore"
  if (m === "walk" && touch && window.innerWidth <= 640) setCollapsed(true)
  refresh()
}

function enterDriver() {
  savedMode = state.mode
  savedOrbit = { pos: camera.position.clone(), target: orbit.target.clone() }
  state.driver = true
  fly = null
  driverLook.yaw = Math.PI // along the forks
  driverLook.pitch = -0.22
  orbit.enabled = false
  refresh()
}
function exitDriver() {
  state.driver = false
  if (savedMode === "orbit" && savedOrbit) {
    camera.position.copy(savedOrbit.pos)
    orbit.target.copy(savedOrbit.target)
  }
  state.mode = savedMode
  orbit.enabled = state.mode === "orbit" && state.phase === "explore"
  refresh()
}

function setZone(on: boolean) {
  state.zoneOn = on
  world.zone.visible = on
  refresh()
}
function setLoad(on: boolean) {
  if (on === state.loadOn) return
  const before = areaOfLevel(grid, ZONE_RED)
  state.loadOn = on
  world.loadMesh.visible = on
  recompute()
  const after = areaOfLevel(grid, ZONE_RED)
  ui.delta.hidden = false
  ui.delta.textContent = "Red area " + before.toFixed(1) + " → " + after.toFixed(1) + " m²" + (on ? " with a 1.8 m load on the forks." : " without the load.")
  refresh()
}
function standOnMarked() {
  if (state.driver) exitDriver()
  setMode("walk")
  state.walker.x = marked.x
  state.walker.z = marked.z
  state.walker.yaw = Math.atan2(marked.x, marked.z) // face the truck (forward = (-sin yaw, -cos yaw))
  state.walker.pitch = -0.42
  walkTarget = null
}

// ---------- UI refresh ----------
function setPressed(b: HTMLButtonElement, on: boolean) {
  b.setAttribute("aria-pressed", String(on))
}
function refresh() {
  setPressed(ui.zone, state.zoneOn)
  setPressed(ui.eyes, state.driver)
  setPressed(ui.load, state.loadOn)
  ui.eyes.lastChild!.textContent = state.driver ? "Back to my spot" : "Driver's eyes"
  world.you.visible = state.mode === "orbit" || state.driver
  ui.hint.textContent = state.driver
    ? "You're in the driver's seat, eyes " + Math.round(state.eyeHeight * 100) + " cm up. Drag to look. The figure is where you stood."
    : state.mode === "walk"
      ? touch
        ? "Use the stick to walk and drag to look. Tap the floor to walk there."
        : "W A S D or arrow keys to walk, drag to look, click the floor to walk there."
      : "Drag to orbit, scroll or pinch to zoom."
  ui.joy.hidden = !(touch && state.mode === "walk" && !state.driver && state.phase !== "hero")
  layout()
}

function setCollapsed(c: boolean) {
  ui.panel.classList.toggle("is-collapsed", c)
  ui.collapse.textContent = c ? "+" : "–"
  ui.collapse.setAttribute("aria-expanded", String(!c))
  layout()
}

// ---------- tour ----------
interface Step {
  title: string
  body: () => string
  apply: () => void
}
const STEPS: Step[] = [
  {
    title: "This is a 5,000 lb forklift.",
    body: () => "A real-size stand-in for a sit-down counterbalance truck. The driver sits behind the mast, eyes <b>1.9 m</b> up.",
    apply: () => {
      setMode("orbit")
      setZone(false)
      setLoad(false)
      flyTo(POSE.truck)
    },
  },
  {
    title: "Its blind area, at real size.",
    body: () =>
      "Every 10 cm of floor gets a sight line from the driver's eye. <b style='color:var(--red)'>Red</b>: a standing adult is hidden. <b style='color:var(--amber)'>Amber</b>: someone crouching. <b style='color:var(--yellow)'>Yellow</b>: only the floor.",
    apply: () => {
      setMode("orbit")
      setZone(true)
      setLoad(false)
      flyTo(POSE.zone)
    },
  },
  {
    title: "Walk into the red.",
    body: () => "You're on the marked point, <b>" + whereRelative(marked.x, marked.z) + "</b>. Hear the chime? The driver can't see you here.",
    apply: () => {
      setZone(true)
      setLoad(false)
      state.prevLevel = ZONE_CLEAR
      standOnMarked()
    },
  },
  {
    title: "Now sit in the driver's seat.",
    body: () => "From up here the <b>mast upright and lift cylinder</b> hide the spot you were standing on. The red strips sit right behind them. Drag to look around.",
    apply: () => {
      if (!state.driver) enterDriver()
    },
  },
  {
    title: "Add a load on the forks.",
    body: () =>
      "A 1.8 m pallet load blocks the forward view: red grows from <b>" + redWith(false).toFixed(1) + " to " + redWith(true).toFixed(1) + " m²</b>. That's why OSHA says drive with the load trailing.",
    apply: () => {
      if (state.driver) exitDriver()
      setMode("orbit")
      setZone(true)
      setLoad(true)
      flyTo(POSE.load)
    },
  },
  {
    title: "Your turn.",
    body: () => "Walk anywhere, change the driver's height, toggle the load. This is the same engine the SPECS Lens runs. <b>A training aid: it never says a spot is safe.</b>",
    apply: () => {
      if (state.driver) exitDriver()
      setMode("orbit")
      setLoad(false)
      setZone(true)
      flyTo(POSE.zone)
    },
  },
]
let step = 0
ui.tourDots.innerHTML = STEPS.map(() => "<i></i>").join("")

function showStep(i: number) {
  step = Math.max(0, Math.min(STEPS.length - 1, i))
  const s = STEPS[step]
  s.apply()
  ui.tourStep.textContent = "Step " + (step + 1) + " of " + STEPS.length
  ui.tourTitle.textContent = s.title
  ui.tourBody.innerHTML = s.body()
  ui.tourBack.style.visibility = step === 0 ? "hidden" : "visible"
  ui.tourNext.textContent = step === STEPS.length - 1 ? "Start exploring" : "Next"
  ;[...ui.tourDots.children].forEach((d, k) => d.classList.toggle("is-done", k <= step))
  refresh()
}

function startTour() {
  state.phase = "tour"
  orbit.autoRotate = false
  orbit.enabled = false
  ui.hero.hidden = true
  ui.panel.hidden = true
  ui.tour.hidden = false
  showStep(0)
}
function startExplore() {
  state.phase = "explore"
  orbit.autoRotate = false
  ui.hero.hidden = true
  ui.tour.hidden = true
  ui.panel.hidden = false
  ui.delta.hidden = true
  if (state.mode === "orbit" && !state.driver) {
    orbit.enabled = true
    flyTo(POSE.zone)
  }
  refresh()
}

// ---------- input ----------
const keys = new Set<string>()
window.addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).tagName === "INPUT") return
  keys.add(e.key.toLowerCase())
})
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()))

let drag: { x: number; y: number; moved: number } | null = null
canvas.addEventListener("pointerdown", (e) => {
  drag = { x: e.clientX, y: e.clientY, moved: 0 }
  canvas.setPointerCapture(e.pointerId)
  if (state.phase === "hero") orbit.autoRotate = false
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
  const hit = ray.intersectObject(world.floor)[0]
  if (hit) walkTarget = { x: hit.point.x, z: hit.point.z }
})

// Joystick (touch, walk mode)
const joy = { x: 0, y: 0, id: -1 }
function moveJoy(e: PointerEvent) {
  const r = ui.joy.getBoundingClientRect()
  let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
  let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
  const m = Math.hypot(dx, dy)
  if (m > 1) {
    dx /= m
    dy /= m
  }
  const dead = Math.hypot(dx, dy) < 0.15
  joy.x = dead ? 0 : dx
  joy.y = dead ? 0 : dy
  ui.joyNub.style.transform = `translate(${dx * 36}px, ${dy * 36}px)`
}
ui.joy.addEventListener("pointerdown", (e) => {
  joy.id = e.pointerId
  ui.joy.setPointerCapture(e.pointerId)
  moveJoy(e)
})
ui.joy.addEventListener("pointermove", (e) => {
  if (e.pointerId === joy.id) moveJoy(e)
})
const endJoy = () => {
  joy.id = -1
  joy.x = joy.y = 0
  ui.joyNub.style.transform = ""
}
ui.joy.addEventListener("pointerup", endJoy)
ui.joy.addEventListener("pointercancel", endJoy)

// Don't walk through the truck (or the load): those cells are "occupied" in the engine grid.
function canStand(x: number, z: number): boolean {
  return levelAt(grid, x, z) !== ZONE_OCCUPIED && Math.abs(x) < 11 && Math.abs(z) < 11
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

// ---------- wiring ----------
ui.startTour.addEventListener("click", startTour)
ui.explore.addEventListener("click", startExplore)
ui.openTour.addEventListener("click", startTour)
ui.openHelp.addEventListener("click", () => ui.help.showModal())
ui.tourNext.addEventListener("click", () => (step === STEPS.length - 1 ? startExplore() : showStep(step + 1)))
ui.tourBack.addEventListener("click", () => showStep(step - 1))
ui.tourSkip.addEventListener("click", startExplore)
ui.collapse.addEventListener("click", () => setCollapsed(!ui.panel.classList.contains("is-collapsed")))
ui.modeOrbit.addEventListener("click", () => {
  setMode("orbit")
  flyTo(POSE.zone, 0.9)
})
ui.modeWalk.addEventListener("click", () => setMode("walk"))
ui.zone.addEventListener("click", () => setZone(!state.zoneOn))
ui.marked.addEventListener("click", standOnMarked)
ui.eyes.addEventListener("click", () => (state.driver ? exitDriver() : enterDriver()))
ui.load.addEventListener("click", () => setLoad(!state.loadOn))
let eyeTimer = 0
ui.eye.addEventListener("input", () => {
  state.eyeHeight = Number(ui.eye.value) / 100
  ui.eyeVal.textContent = ui.eye.value + " cm"
  window.clearTimeout(eyeTimer)
  eyeTimer = window.setTimeout(() => {
    recompute()
    refresh()
  }, 40)
})

// ---------- layout ----------
function layout() {
  const w = window.innerWidth
  const h = window.innerHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  const narrow = w <= 640
  camera.fov = narrow ? 70 : 55
  // On phones, keep the scene centred in the space above the bottom sheet or the tour card.
  let cover = 0
  if (narrow) {
    if (!ui.panel.hidden && !ui.panel.classList.contains("is-collapsed")) cover = ui.panel.getBoundingClientRect().height
    else if (!ui.tour.hidden) cover = ui.tour.getBoundingClientRect().height + 12
  }
  if (cover > 0) camera.setViewOffset(w, h, 0, cover / 2, w, h)
  else camera.clearViewOffset()
  camera.updateProjectionMatrix()
  // Keep the stick above whatever covers the bottom of the screen.
  let joyBottom = 24
  if (!ui.tour.hidden) joyBottom = ui.tour.getBoundingClientRect().height + 36
  else if (narrow && !ui.panel.hidden && !ui.panel.classList.contains("is-collapsed")) joyBottom = ui.panel.getBoundingClientRect().height + 16
  ui.joy.style.bottom = joyBottom + "px"
}
window.addEventListener("resize", layout)

// ---------- walk-in label ----------
function showToast(level: number, x: number, z: number) {
  const head = headlineFor(level)
  if (!head || !state.zoneOn || state.driver || state.mode !== "walk" || state.phase === "hero") {
    ui.toast.hidden = true
    return
  }
  if (ui.toast.hidden || ui.toast.dataset.level !== String(level)) {
    ui.toast.hidden = false
    ui.toast.dataset.level = String(level)
    ui.toast.style.animation = "none"
    void ui.toast.offsetWidth
    ui.toast.style.animation = ""
  }
  ui.toastHead.textContent = head
  ui.toastWhere.textContent = whereRelative(x, z)
}

// ---------- frame loop ----------
const clock = new THREE.Clock()
const euler = new THREE.Euler(0, 0, 0, "YXZ")
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05)
  const t = clock.elapsedTime
  const w = state.walker

  if (state.mode === "walk" && !state.driver) {
    const speed = 1.6 * dt
    const fx = -Math.sin(w.yaw)
    const fz = -Math.cos(w.yaw)
    let mx = 0
    let mz = 0
    if (keys.has("w") || keys.has("arrowup")) {
      mx += fx
      mz += fz
    }
    if (keys.has("s") || keys.has("arrowdown")) {
      mx -= fx
      mz -= fz
    }
    if (keys.has("a") || keys.has("arrowleft")) {
      mx += fz
      mz -= fx
    }
    if (keys.has("d") || keys.has("arrowright")) {
      mx -= fz
      mz += fx
    }
    if (joy.x || joy.y) {
      mx += -joy.y * fx - joy.x * fz
      mz += -joy.y * fz + joy.x * fx
    }
    if (mx || mz) {
      walkTarget = null
      const l = Math.max(1, Math.hypot(mx, mz))
      moveWalker((mx / l) * speed, (mz / l) * speed)
    } else if (walkTarget) {
      const ddx = walkTarget.x - w.x
      const ddz = walkTarget.z - w.z
      const d = Math.hypot(ddx, ddz)
      if (d < 0.02) walkTarget = null
      else {
        const stepLen = Math.min(d, 1.4 * dt)
        const bx = w.x
        const bz = w.z
        moveWalker((ddx / d) * stepLen, (ddz / d) * stepLen)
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
  } else if (fly) {
    fly.t = Math.min(1, fly.t + dt / fly.dur)
    const k = ease(fly.t)
    camera.position.lerpVectors(fly.fromPos, fly.toPos, k)
    orbit.target.lerpVectors(fly.fromT, fly.toT, k)
    camera.lookAt(orbit.target)
    if (fly.t >= 1) {
      fly = null
      orbit.update()
    }
  } else {
    orbit.update()
  }
  world.you.position.set(w.x, 0, w.z)
  world.you.rotation.y = w.yaw

  // Walk-in: the engine decides the level, the label and whether to chime.
  let level = state.zoneOn ? levelAt(grid, w.x, w.z) : ZONE_CLEAR
  if (level === ZONE_OCCUPIED) level = ZONE_CLEAR
  if (state.mode === "walk" && !state.driver && shouldChime(state.prevLevel, level)) chime()
  state.prevLevel = level
  showToast(level, w.x, w.z)

  world.update(t, state.mode === "walk" && !state.driver ? level : ZONE_CLEAR)
  renderer.render(scene, camera)
  requestAnimationFrame(tick)
}

// ---------- start ----------
recompute()
orbit.autoRotate = !reducedMotion
setZone(true)
requestAnimationFrame(tick)
