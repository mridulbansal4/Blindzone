/**
 * BlindZone web: a landing page with a live 3D hero, and a four-chapter interactive demo.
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
const ui = {
  landing: $("landing"),
  stage: $("stage"),
  demo: $("demo"),
  viewport: $("viewport"),
  back: $<HTMLButtonElement>("back"),
  toast: $("toast"),
  toastHead: $("toastHead"),
  toastWhere: $("toastWhere"),
  joy: $("joy"),
  joyNub: $("joyNub"),
  capKicker: $("capKicker"),
  capTitle: $("capTitle"),
  capBody: $("capBody"),
  extra: $("extra"),
  chapters: [...document.querySelectorAll<HTMLButtonElement>("#chapters button")],
}
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const touch = window.matchMedia("(pointer: coarse)").matches

// ---------- state ----------
const WALK_EYE = 1.6 // m, a standing adult
const state = {
  inDemo: false,
  chapter: 0,
  loadOn: false,
  eyeHeight: FORKLIFT.eyeHeightDefault,
  view: "orbit" as "orbit" | "walk" | "driver",
  walker: { x: -3, z: 0, yaw: -Math.PI / 2, pitch: -0.25 },
  prevLevel: ZONE_CLEAR,
}
let grid: BlindGrid = computeBlindGrid(forkliftScene({ eyeHeight: state.eyeHeight, load: false }), DEFAULT_GRID)
const marked = redStripCenterAt(grid, MARKED_POINT_Z) ?? { x: 0.6, z: MARKED_POINT_Z }

// ---------- renderer, camera, world ----------
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
const canvas = renderer.domElement
canvas.setAttribute("aria-label", "3D view of a forklift in a warehouse with its blind area painted on the floor")
ui.stage.prepend(canvas)

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 200)
const orbit = new OrbitControls(camera, canvas)
orbit.enableDamping = true
orbit.maxPolarAngle = Math.PI * 0.47
orbit.minDistance = 2.5
orbit.maxDistance = 22
orbit.autoRotateSpeed = 0.8
orbit.enabled = false
const world = buildWorld(scene, renderer)
world.setMarked(marked.x, marked.z)

const POSE = {
  hero: { pos: new THREE.Vector3(-8.5, 7.5, -6.5), target: new THREE.Vector3(0.3, 0.3, 2.0) },
  zone: { pos: new THREE.Vector3(-8.2, 9.2, -3.2), target: new THREE.Vector3(0.3, 0, 2.6) },
  load: { pos: new THREE.Vector3(-6.2, 6.6, -0.2), target: new THREE.Vector3(0, 0.3, 3.4) },
}
camera.position.copy(POSE.hero.pos)
orbit.target.copy(POSE.hero.target)
orbit.update()

type Fly = { fromPos: THREE.Vector3; fromT: THREE.Vector3; toPos: THREE.Vector3; toT: THREE.Vector3; t: number; dur: number }
let fly: Fly | null = null
function flyTo(p: { pos: THREE.Vector3; target: THREE.Vector3 }, dur = 1.2) {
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
}
const m2 = (level: number, g: BlindGrid = grid) => areaOfLevel(g, level).toFixed(1) + " m²"
const redCache = new Map<string, number>()
function redWith(load: boolean): number {
  const key = state.eyeHeight.toFixed(2) + (load ? "L" : "")
  let v = redCache.get(key)
  if (v === undefined) {
    v = areaOfLevel(computeBlindGrid(forkliftScene({ eyeHeight: state.eyeHeight, load }), DEFAULT_GRID), ZONE_RED)
    redCache.set(key, v)
  }
  return v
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

// ---------- chapters ----------
const driverLook = { yaw: Math.PI, pitch: -0.45 }
let walkTarget: { x: number; z: number } | null = null

function setLoad(on: boolean) {
  state.loadOn = on
  world.loadMesh.visible = on
  recompute()
}

function legendHTML() {
  const chip = (c: string, label: string, v: string) => `<span class="chip"><i style="background:${c}"></i>${label} <b>${v}</b></span>`
  return `<div class="legend">${chip("var(--red)", "Standing adult hidden", m2(ZONE_RED))}${chip("var(--amber)", "Crouching", m2(ZONE_AMBER))}${chip("var(--yellow)", "Only the floor", m2(ZONE_FLOOR))}</div>`
}

const CHAPTERS = [
  {
    kicker: "Chapter 1 · Blind area",
    title: "Where the driver can't see",
    body: () => "Every 10 cm of floor is tested with a sight line from the driver's eye. Drag to look around.",
    enter: () => {
      state.view = "orbit"
      if (state.loadOn) setLoad(false)
      flyTo(POSE.zone)
    },
    extra: () => legendHTML(),
  },
  {
    kicker: "Chapter 2 · Walk in",
    title: "You're standing in a mast strip",
    body: () =>
      `<b>${whereRelative(marked.x, marked.z)}</b>. The driver can't see you here. ` +
      (touch ? "Walk with the stick and drag to look." : "Walk with W A S D and drag to look.") +
      " Step out and the warning goes.",
    enter: () => {
      if (state.loadOn) setLoad(false)
      state.view = "walk"
      state.walker = { x: marked.x, z: marked.z, yaw: Math.atan2(marked.x, marked.z), pitch: -0.42 }
      state.prevLevel = ZONE_CLEAR
      walkTarget = null
    },
    extra: () => "",
  },
  {
    kicker: "Chapter 3 · Driver's eyes",
    title: "From the driver's seat",
    body: () => "The spot you stood on is hidden behind the mast and the lift cylinder. That's why the red strips are there. Drag to look around.",
    enter: () => {
      if (state.loadOn) setLoad(false)
      state.view = "driver"
      driverLook.yaw = Math.PI
      driverLook.pitch = -0.45 // look down the forks so the strips behind the mast are in view
    },
    extra: () =>
      `<label class="slider">Driver eye height <input type="range" id="eye" min="175" max="205" step="1" value="${Math.round(state.eyeHeight * 100)}" /><b id="eyeVal">${Math.round(state.eyeHeight * 100)} cm</b></label>`,
  },
  {
    kicker: "Chapter 4 · Load on the forks",
    title: "A load blocks the forward view",
    body: () =>
      `With a 1.8 m pallet load, red inside the 12 m zone grows from <b>${redWith(false).toFixed(1)} to ${redWith(true).toFixed(1)} m²</b>. That's why OSHA says drive with the load trailing.`,
    enter: () => {
      state.view = "orbit"
      if (!state.loadOn) setLoad(true)
      flyTo(POSE.load)
    },
    extra: () =>
      `<button class="toggle" id="loadToggle" aria-pressed="${state.loadOn}"><span class="toggle__track"></span>Load on the forks</button>`,
  },
]

function showChapter(i: number) {
  state.chapter = Math.max(0, Math.min(CHAPTERS.length - 1, i))
  const c = CHAPTERS[state.chapter]
  c.enter()
  ui.capKicker.textContent = c.kicker
  ui.capTitle.textContent = c.title
  ui.capBody.innerHTML = c.body()
  ui.extra.innerHTML = c.extra()
  ui.chapters.forEach((b, k) => {
    b.classList.toggle("is-on", k === state.chapter)
    b.setAttribute("aria-current", k === state.chapter ? "step" : "false")
  })
  orbit.enabled = state.view === "orbit"
  ui.joy.hidden = !(touch && state.view === "walk")
  wireExtra()
  layout()
}

function wireExtra() {
  const eye = document.getElementById("eye") as HTMLInputElement | null
  if (eye) {
    let timer = 0
    eye.addEventListener("input", () => {
      state.eyeHeight = Number(eye.value) / 100
      document.getElementById("eyeVal")!.textContent = eye.value + " cm"
      window.clearTimeout(timer)
      timer = window.setTimeout(recompute, 40)
    })
  }
  const toggle = document.getElementById("loadToggle")
  if (toggle) {
    toggle.addEventListener("click", () => {
      setLoad(!state.loadOn)
      toggle.setAttribute("aria-pressed", String(state.loadOn))
      ui.capBody.innerHTML = CHAPTERS[3].body()
    })
  }
}

// ---------- landing <-> demo ----------
let returnFocus: HTMLElement | null = null
function openDemo(chapter: number) {
  returnFocus = document.activeElement as HTMLElement | null
  state.inDemo = true
  orbit.autoRotate = false
  ui.demo.hidden = false
  ui.landing.setAttribute("aria-hidden", "true")
  ui.landing.inert = true
  document.body.style.overflow = "hidden"
  ui.viewport.appendChild(canvas)
  showChapter(chapter)
  ui.chapters[state.chapter].focus()
  if (location.hash !== "#demo") history.pushState({ demo: true }, "", "#demo")
}
function closeDemo(fromHistory = false) {
  state.inDemo = false
  state.view = "orbit"
  ui.demo.hidden = true
  ui.toast.hidden = true
  ui.landing.removeAttribute("aria-hidden")
  ui.landing.inert = false
  document.body.style.overflow = ""
  returnFocus?.focus()
  ui.stage.prepend(canvas)
  if (state.loadOn) setLoad(false)
  orbit.enabled = false
  orbit.autoRotate = !reducedMotion
  flyTo(POSE.hero, 0.01)
  layout()
  if (!fromHistory && location.hash === "#demo") history.back()
}
document.querySelectorAll<HTMLElement>("[data-start]").forEach((el) =>
  el.addEventListener("click", () => openDemo(Number(el.dataset.start) || 0)),
)
ui.back.addEventListener("click", () => closeDemo())
window.addEventListener("popstate", () => {
  if (state.inDemo && location.hash !== "#demo") closeDemo(true)
})
ui.chapters.forEach((b, k) => b.addEventListener("click", () => showChapter(k)))

// ---------- input ----------
const keys = new Set<string>()
window.addEventListener("keydown", (e) => {
  if (!state.inDemo || (e.target as HTMLElement).tagName === "INPUT") return
  const k = e.key.toLowerCase()
  if (k >= "1" && k <= "4") showChapter(Number(k) - 1)
  else if (k === "escape") closeDemo()
  else keys.add(k)
})
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()))
window.addEventListener("blur", () => keys.clear())

let drag: { x: number; y: number; moved: number } | null = null
canvas.addEventListener("pointerdown", (e) => {
  if (!state.inDemo) return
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
  const look = state.view === "driver" ? driverLook : state.view === "walk" ? state.walker : null
  if (!look) return
  look.yaw -= dx * 0.004
  look.pitch = Math.max(-1.35, Math.min(1.2, look.pitch - dy * 0.004))
})
canvas.addEventListener("pointerup", (e) => {
  const wasTap = drag !== null && drag.moved < 6
  drag = null
  if (!wasTap || state.view !== "walk") return
  const r = canvas.getBoundingClientRect()
  const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  const ray = new THREE.Raycaster()
  ray.setFromCamera(ndc, camera)
  const hit = ray.intersectObject(world.floor)[0]
  if (hit) walkTarget = { x: hit.point.x, z: hit.point.z }
})

// Touch stick (walk chapter only)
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
  ui.joyNub.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`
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

// You can't walk through the truck or the load: those cells are "occupied" in the engine grid.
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

// ---------- layout ----------
function layout() {
  const host = state.inDemo ? ui.viewport : ui.stage
  const w = Math.max(1, host.clientWidth)
  const h = Math.max(1, host.clientHeight)
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.fov = state.inDemo ? (w <= 767 ? 68 : 52) : 42
  // In the demo, keep the scene centred in the space above the caption dock.
  const dock = document.querySelector(".dock") as HTMLElement
  const cover = state.inDemo && dock ? dock.getBoundingClientRect().height + 20 : 0
  if (cover > 0 && state.view === "orbit") camera.setViewOffset(w, h, 0, cover / 2, w, h)
  else camera.clearViewOffset()
  camera.updateProjectionMatrix()
  ui.joy.style.bottom = (dock ? dock.getBoundingClientRect().height + 36 : 24) + "px"
}
window.addEventListener("resize", layout)
new ResizeObserver(layout).observe(ui.stage)

// Only render the landing hero while it is on screen.
let stageVisible = true
new IntersectionObserver((es) => (stageVisible = es[0].isIntersecting)).observe(ui.stage)

// ---------- walk-in label ----------
function showToast(level: number, x: number, z: number) {
  const head = headlineFor(level)
  if (!head || state.view !== "walk" || !state.inDemo) {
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
  // Only touch the live region when the words change, so screen readers aren't flooded every frame.
  const where = whereRelative(x, z)
  if (ui.toastHead.textContent !== head) ui.toastHead.textContent = head
  if (ui.toastWhere.textContent !== where) ui.toastWhere.textContent = where
}

// ---------- frame loop ----------
const clock = new THREE.Clock()
const euler = new THREE.Euler(0, 0, 0, "YXZ")
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function tick() {
  requestAnimationFrame(tick)
  const dt = Math.min(clock.getDelta(), 0.05)
  if (!state.inDemo && (!stageVisible || document.hidden)) return
  const t = clock.elapsedTime
  const w = state.walker

  if (state.view === "walk") {
    const speed = 1.6 * dt
    const fx = -Math.sin(w.yaw)
    const fz = -Math.cos(w.yaw)
    let mx = 0
    let mz = 0
    const press = (a: string, b: string) => keys.has(a) || keys.has(b)
    if (press("w", "arrowup")) (mx += fx), (mz += fz)
    if (press("s", "arrowdown")) (mx -= fx), (mz -= fz)
    if (press("a", "arrowleft")) (mx += fz), (mz -= fx)
    if (press("d", "arrowright")) (mx -= fz), (mz += fx)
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
        const bx = w.x
        const bz = w.z
        const stepLen = Math.min(d, 1.4 * dt)
        moveWalker((ddx / d) * stepLen, (ddz / d) * stepLen)
        if (w.x === bx && w.z === bz) walkTarget = null
      }
    }
  }

  if (state.view === "driver") {
    const e = eyePoint(state.eyeHeight)
    camera.position.set(e.x, e.y, e.z)
    euler.set(driverLook.pitch, driverLook.yaw, 0)
    camera.quaternion.setFromEuler(euler)
  } else if (state.view === "walk") {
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
  world.you.visible = state.view !== "walk"
  world.you.position.set(w.x, 0, w.z)
  world.you.rotation.y = w.yaw

  // Walk-in: the engine decides the level, the label and whether to chime.
  let level = levelAt(grid, w.x, w.z)
  if (level === ZONE_OCCUPIED) level = ZONE_CLEAR
  if (state.view === "walk" && shouldChime(state.prevLevel, level)) chime()
  state.prevLevel = level
  showToast(level, w.x, w.z)

  world.update(t, state.view === "walk" ? level : ZONE_CLEAR, reducedMotion)
  renderer.render(scene, camera)
}

// ---------- start ----------
recompute()
orbit.autoRotate = !reducedMotion
layout()
requestAnimationFrame(tick)
if (location.hash === "#demo") openDemo(0)

// Dev-only handle for debugging in the browser console (stripped from production builds).
if ((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV) {
  ;(window as unknown as Record<string, unknown>).__bz = { scene, world, renderer, camera, state }
}
