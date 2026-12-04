/**
 * Procedural textures, drawn on canvases at start-up: no image downloads, no licences to track.
 * Deterministic (seeded) so the warehouse looks the same on every visit.
 */
import * as THREE from "three"

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return [c, c.getContext("2d")!]
}

function toTexture(c: HTMLCanvasElement, repeat = 1, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeat, repeat)
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Speckle + blotch noise over a base colour. */
function grain(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number, amount: number, dots: number) {
  for (let i = 0; i < dots; i++) {
    const v = r() < 0.5 ? 0 : 255
    ctx.fillStyle = `rgba(${v},${v},${v},${r() * amount})`
    const s = r() * 2.2 + 0.4
    ctx.fillRect(r() * w, r() * h, s, s)
  }
}

function blotches(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, colour: string, maxR: number) {
  for (let i = 0; i < n; i++) {
    const x = r() * w
    const y = r() * h
    const rad = maxR * (0.3 + r())
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, colour)
    g.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = g
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
}

/**
 * Warehouse floor: sealed concrete with saw-cut joints every 3 m, tyre scuffs and painted markings.
 * One 24 m x 24 m texture (no visible tiling), centred on the truck. `pxPerM` px per metre.
 */
export function floorTexture(): THREE.CanvasTexture {
  const M = 24
  const pxPerM = 85
  const S = M * pxPerM
  const [c, ctx] = canvas(S, S)
  const r = rng(7)
  const toPx = (m: number) => (m + M / 2) * pxPerM // engine x/z (m) -> px

  ctx.fillStyle = "#b7b2ab"
  ctx.fillRect(0, 0, S, S)
  blotches(ctx, S, S, r, 260, "rgba(255,255,255,0.035)", 120)
  blotches(ctx, S, S, r, 160, "rgba(0,0,0,0.07)", 90)
  grain(ctx, S, S, r, 0.12, 90000)

  // Tyre scuffs: long soft dark arcs.
  ctx.lineCap = "round"
  for (let i = 0; i < 70; i++) {
    ctx.strokeStyle = `rgba(40,36,32,${0.05 + r() * 0.08})`
    ctx.lineWidth = 6 + r() * 10
    ctx.beginPath()
    const x = r() * S
    const y = r() * S
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + (r() - 0.5) * 500, y + (r() - 0.5) * 500, x + (r() - 0.5) * 900, y + (r() - 0.5) * 900)
    ctx.stroke()
  }

  // Saw-cut joints every 3 m.
  ctx.strokeStyle = "rgba(60,55,50,0.45)"
  ctx.lineWidth = 2
  for (let m = -12; m <= 12; m += 3) {
    ctx.beginPath()
    ctx.moveTo(toPx(m), 0)
    ctx.lineTo(toPx(m), S)
    ctx.moveTo(0, toPx(m))
    ctx.lineTo(S, toPx(m))
    ctx.stroke()
  }

  // Painted markings (worn): x = engine x (across the truck), y = engine z (along the forks).
  const paint = (colour: string, alpha: number) => {
    ctx.globalAlpha = alpha
    ctx.fillStyle = colour
    ctx.strokeStyle = colour
  }
  // Pedestrian walkway along the start side: two yellow lines with green "walk" footprints in between.
  paint("#e8c62e", 0.85)
  const wx0 = toPx(-4.2)
  const wx1 = toPx(-2.4)
  ctx.fillRect(wx0 - 6, 0, 12, S)
  ctx.fillRect(wx1 - 6, 0, 12, S)
  paint("#3fb56b", 0.55)
  for (let m = -11; m < 11; m += 1.6) {
    const px = toPx(-3.3)
    const py = toPx(m)
    ctx.beginPath()
    ctx.ellipse(px - 14, py, 9, 18, 0, 0, Math.PI * 2)
    ctx.ellipse(px + 14, py + 40, 9, 18, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  // Aisle edge lines either side of the truck's travel lane.
  paint("#e8c62e", 0.6)
  for (const m of [-1.6, 1.6]) {
    for (let z = -11; z < 11; z += 1.2) ctx.fillRect(toPx(m) - 5, toPx(z), 10, 0.7 * pxPerM)
  }
  // Parking box for the truck, with hazard hatching at the rear.
  paint("#e8c62e", 0.7)
  ctx.lineWidth = 10
  ctx.strokeRect(toPx(-0.85), toPx(-1.45), 1.7 * pxPerM, 2.9 * pxPerM)
  ctx.save()
  ctx.beginPath()
  ctx.rect(toPx(-0.85), toPx(-2.25), 1.7 * pxPerM, 0.7 * pxPerM)
  ctx.clip()
  for (let i = -20; i < 40; i++) {
    ctx.beginPath()
    ctx.moveTo(toPx(-0.85) + i * 26, toPx(-2.25))
    ctx.lineTo(toPx(-0.85) + i * 26 + 60, toPx(-1.55))
    ctx.lineWidth = 12
    ctx.stroke()
  }
  ctx.restore()
  // Rack bay lines.
  paint("#ffffff", 0.6)
  ctx.lineWidth = 6
  ctx.strokeRect(toPx(3.95), toPx(-3.3), 1.3 * pxPerM, 6.2 * pxPerM)
  ctx.globalAlpha = 1

  // Wear over the paint.
  grain(ctx, S, S, r, 0.1, 40000)
  return toTexture(c, 1)
}

/** Industrial paint (safety yellow, steel grey...) with light grime toward the bottom. */
export function paintTexture(base: string, seed: number, grime = 0.25): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 256)
  const r = rng(seed)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 256, 256)
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, "rgba(255,255,255,0.06)")
  g.addColorStop(0.6, "rgba(0,0,0,0)")
  g.addColorStop(1, `rgba(20,16,10,${grime})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  blotches(ctx, 256, 256, r, 14, `rgba(40,30,20,${grime * 0.3})`, 30)
  grain(ctx, 256, 256, r, 0.08, 3000)
  return toTexture(c, 1)
}

/** Black/yellow hazard chevrons for the counterweight's rear face. */
export function hazardTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 256)
  ctx.fillStyle = "#f4c21b"
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = "#16161a"
  for (let i = -8; i < 10; i++) {
    ctx.beginPath()
    ctx.moveTo(i * 48, 256)
    ctx.lineTo(i * 48 + 24, 256)
    ctx.lineTo(i * 48 + 24 + 256, 0)
    ctx.lineTo(i * 48 + 256, 0)
    ctx.fill()
  }
  grain(ctx, 256, 256, rng(3), 0.1, 2500)
  return toTexture(c, 1)
}

/** Yellow body side with a capacity decal. */
export function decalTexture(text: string, sub: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 256)
  ctx.fillStyle = "#f2c31d"
  ctx.fillRect(0, 0, 512, 256)
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0.65, "rgba(0,0,0,0)")
  g.addColorStop(1, "rgba(30,22,10,0.35)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 256)
  ctx.fillStyle = "#16161a"
  ctx.fillRect(40, 70, 300, 70)
  ctx.fillStyle = "#f2c31d"
  ctx.font = "700 48px 'Atkinson Hyperlegible', system-ui, sans-serif"
  ctx.textBaseline = "middle"
  ctx.fillText(text, 58, 106)
  ctx.fillStyle = "#16161a"
  ctx.font = "700 26px 'Atkinson Hyperlegible', system-ui, sans-serif"
  ctx.fillText(sub, 44, 172)
  grain(ctx, 512, 256, rng(11), 0.08, 4000)
  return toTexture(c, 1)
}

/** Rough sawn pallet wood. */
export function woodTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 256)
  const r = rng(21)
  ctx.fillStyle = "#b08a5a"
  ctx.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = `rgba(80,50,20,${0.05 + r() * 0.12})`
    ctx.fillRect(0, y + Math.sin(y * 0.15) * 2, 256, 1)
  }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = "rgba(70,40,15,0.35)"
    ctx.beginPath()
    ctx.ellipse(r() * 256, r() * 256, 6 + r() * 6, 3 + r() * 3, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  return toTexture(c, 1)
}

/** Kraft cardboard with packing tape and a shipping label. */
export function cardboardTexture(seed: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 256)
  const r = rng(seed)
  ctx.fillStyle = "#c39a62"
  ctx.fillRect(0, 0, 256, 256)
  grain(ctx, 256, 256, r, 0.12, 6000)
  ctx.fillStyle = "rgba(225,205,160,0.75)"
  ctx.fillRect(0, 112, 256, 32)
  ctx.fillStyle = "#f3f1ea"
  ctx.fillRect(28 + r() * 80, 30 + r() * 30, 70, 46)
  ctx.fillStyle = "#2a2a2a"
  for (let i = 0; i < 4; i++) ctx.fillRect(36 + r() * 60, 40 + i * 8 + r() * 20, 30 + r() * 20, 3)
  return toTexture(c, 1)
}

/** Corrugated metal wall panels for the distant warehouse walls. */
export function corrugatedTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 256)
  const r = rng(31)
  for (let x = 0; x < 256; x++) {
    const v = 200 + Math.sin((x / 256) * Math.PI * 2 * 16) * 16
    ctx.fillStyle = `rgb(${v},${v - 4},${v - 10})`
    ctx.fillRect(x, 0, 1, 256)
  }
  blotches(ctx, 256, 256, r, 10, "rgba(0,0,0,0.12)", 60)
  const t = toTexture(c, 1)
  t.repeat.set(10, 1)
  return t
}

/** Hi-vis vest: orange with a silver reflective band. */
export function hiVisTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(128, 128)
  ctx.fillStyle = "#ff7a1a"
  ctx.fillRect(0, 0, 128, 128)
  ctx.fillStyle = "#d9dde3"
  ctx.fillRect(0, 70, 128, 12)
  ctx.fillRect(0, 96, 128, 12)
  return toTexture(c, 1)
}

/** Soft radial glow used under the marked point. */
export function glowTexture(colour: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(128, 128)
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, colour)
  g.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
