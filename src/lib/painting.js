// The painting behind every page (scenes.js says what's in it). It's painted stroke by stroke on a canvas
// about 160 cells wide, shown large with hard edges, and it never dries:
// - a few strokes are always going down, so it shimmers;
// - the pointer drags the paint, and the smear is soon painted over;
// - the ball's bounces send ripples through it (the ball is ball.js);
// - a new scene spreads over the old one from a point, like the ring from a bounce, while the court, its net
//   and the ball stay where they are.
// The canvas runs the length of the page and scrolls with it; the scene is composed for the first screen,
// and below it the ground goes on under the text.

import { ballAt, drawBall, drop, fall, hop, landings, moving, rest, settled } from './ball'
import { hash, rgb } from './brush'
import { NET, layout, sketch } from './scenes'

const SPREAD = 1.1 // of the first screen's diagonal, per second
const BRUSH = 4 // how far from the pointer the paint is combed, in cells
const PULL = 1.1 // and how far it's drawn along
const BARE = 0xff161210 // the page's ground (tokens.css) before any paint, as ABGR

const reduce = matchMedia('(prefers-reduced-motion: reduce)')

let frame // one screen tall, holding the canvas
let canvas
let ctx
let cell // CSS pixels per cell
let W // the canvas in cells: W across, H to the foot of the first screen, T to the foot of the page
let H
let T
let view // where things are (layout)
let picture // what to paint (sketch)
let shown // the scene's id
let glimpsed = false // whether only the part on screen has been painted over (show)
let held = null // while the page changes: what was on screen, the row it goes to, how high that puts the ball (carry)
let parts // which part of the picture each cell is in
let paint // the wet paint, RGBA
let covered // which coat each cell last got
let coat = 0
let out // the frame on show: the paint, rippled, with the ball over it
let spread = null
let smears = []
let pointer = null
let onBall = false
let ready = 0
let loop = 0
let last = 0

function stroke(i) {
  const x0 = i % W
  const y0 = (i / W) | 0
  const part = parts[i]
  const { colour, angle, length, stray } = picture.stroke(x0, y0, part)
  const off = (most) => (Math.random() - 0.5) * most * stray
  const [r, g, b] = rgb([colour[0] + off(0.055), colour[1] + off(0.02), colour[2] + off(0.026)])
  const turn = angle + (Math.random() - 0.5) * 0.7
  const dx = Math.cos(turn)
  const dy = Math.sin(turn)
  const long = 1 + Math.random() * length
  const wide = Math.random() < 0.35 ? 2 : 1
  covered[i] = coat
  for (let k = 0; k <= long; k++) {
    for (let w = 0; w < wide; w++) {
      const x = Math.round(x0 + (k - long / 2) * dx - w * dy)
      const y = Math.round(y0 + (k - long / 2) * dy + w * dx)
      const n = y * W + x
      if (x < 0 || y < 0 || x >= W || y >= T || parts[n] !== part) continue
      const weave = part === NET && (x + y) & 1 ? 0.86 : 1 // the net's mesh, every other cell darker
      paint[4 * n] = r * weave
      paint[4 * n + 1] = g * weave
      paint[4 * n + 2] = b * weave
      covered[n] = coat
    }
  }
}

// Cover every cell this coat hasn't reached, from a row down, and go over a share of the rest again.
function fill(again, from = 0) {
  for (let i = from * W; i < W * T; i++) if (covered[i] !== coat || Math.random() < again) stroke(i)
}

// Match the canvas to the page. At the same width, paint already down stays where it is.
function fit() {
  const size = Math.max(4, Math.round(frame.clientWidth / 160))
  const [w, h, t] = [frame.clientWidth, frame.clientHeight, frame.parentElement.offsetHeight].map((px) => Math.ceil(px / size))
  if (w === W && h === H && t === T && size === cell) return false
  const before = w === W && { paint, covered }
  ;[cell, W, H, T] = [size, w, h, t]
  canvas.width = W
  canvas.height = T
  canvas.style.width = `${W * cell}px`
  out = ctx.createImageData(W, T)
  covered = new Uint8Array(W * T)
  paint = new Uint8ClampedArray(4 * W * T)
  new Uint32Array(paint.buffer).fill(BARE)
  if (before) {
    paint.set(before.paint.subarray(0, paint.length))
    covered.set(before.covered.subarray(0, covered.length))
  }
  return true
}

function compose() {
  view = layout(W, H, 48 / cell)
  picture = sketch(shown, view)
  parts = new Uint8Array(W * T)
  for (let i = 0; i < parts.length; i++) parts[i] = picture.part(i % W, (i / W) | 0)
}
const recoat = () => { coat = (coat % 250) + 1 }

const place = () => ({ x: view.xb, y: view.yb, R: view.R })

// Change the page, for the reader to land y down the new one, and take what's on screen there. The ball falls
// to its place from where it was, or from just above the frame; if its place is off screen, it stays in the
// picture and is painted over.
export function carry(y, change) {
  const [from, to] = [scrollY, y].map((px) => Math.round(px / cell))
  if (from !== to) {
    const frame = to < view.yb ? paint : out.data
    const up = Math.min(12, Math.max(0, from - to) / view.R)
    held = { rows: frame.slice(4 * W * from, 4 * W * (from + H)), to, up }
  }
  change()
  held = null
}

// Hang a scene. It spreads from the pointer (from the ball's first bounce when the page has just opened). A
// glimpse, for pointing at a section on the home page, paints over only what's on screen: the court itself
// still changes when the reader gets there.
export function show(id, glimpse = false) {
  const first = !view
  if (!first && id === shown && glimpse === glimpsed) return
  const t = performance.now() / 1000
  shown = id
  glimpsed = glimpse
  fit()
  if (held) {
    held.to = Math.min(held.to, T - H) // the page may be shorter than when the reader left it
    paint.set(held.rows.subarray(0, 4 * W * (T - held.to)), 4 * W * held.to)
  }
  compose()
  recoat()
  if (reduce.matches) {
    fill(0.5)
    draw(t)
    return
  }
  if (first) {
    drop(t + 0.35)
    ready = 1000 * settled()
    const [bounce] = landings()
    spread = { x: view.xb + bounce.x * view.R, y: view.yb, from: 0, at: bounce.t, r: 0 }
    return
  }
  const down = held ? held.to : scrollY / cell
  const { x, y } = pointer ?? { x: view.xb, y: view.yb - down }
  spread = { x, y: y + down, from: glimpse ? Math.floor(down) : 0, at: t, r: 0 }
  if (glimpse) return
  if (held?.up) fall(t + 0.15, held.up)
  else hop(t)
}

// When the opening drop is 95% over, in performance.now() time: the hero's text waits for it on the first
// load (page.js). 0 on a still frame.
export const dropOver = () => ready

// The new scene reaches the cells inside the ring, a little raggedly.
function spreadTo(t) {
  if (!spread || t < spread.at) return
  const r = (t - spread.at) * SPREAD * Math.hypot(W, H)
  for (let i = spread.from * W; i < W * T; i++) {
    const x = i % W
    const y = (i / W) | 0
    const d = Math.hypot(x - spread.x, y - spread.y) + 12 * hash(x, y, 5)
    if (d >= spread.r && d < r && (covered[i] !== coat || Math.random() < 0.5)) stroke(i)
  }
  spread.r = r
  if (r < Math.hypot(W, T) + 12) return
  const { from } = spread
  spread = null
  fill(0, from)
}

function smear(x, y, dx, dy) {
  const x0 = Math.max(0, Math.floor(x - BRUSH))
  const x1 = Math.min(W - 1, Math.ceil(x + BRUSH))
  const y0 = Math.max(0, Math.floor(y - 2 * BRUSH))
  const y1 = Math.min(T - 1, Math.ceil(y + 2 * BRUSH))
  const before = paint.slice(4 * W * y0, 4 * W * (y1 + 1))
  for (let py = Math.max(y0, Math.floor(y - BRUSH)); py <= Math.min(y1, y + BRUSH); py++) {
    for (let px = x0; px <= x1; px++) {
      const f = 1 - ((px - x) ** 2 + (py - y) ** 2) / BRUSH ** 2
      if (f <= 0) continue
      const sx = Math.max(0, Math.min(W - 1, Math.round(px - dx * f)))
      const sy = Math.max(y0, Math.min(y1, Math.round(py - dy * f)))
      const n = 4 * ((sy - y0) * W + sx)
      paint.set(before.subarray(n, n + 4), 4 * (py * W + px))
    }
  }
}

// Each bounce moves the paint in a ring along the ground, and kicks up some of the line's chalk.
function bounce(t) {
  const { R, xb, yb, yh } = view
  for (const hit of landings()) {
    const age = t - hit.t
    if (age < 0 || age > 0.9) continue
    const x0 = xb + hit.x * R
    const ring = R * (0.8 + 9 * age)
    const swell = 2 * hit.strength * (1 - age / 0.9)
    const reach = ring + 1.2 * R
    for (let y = Math.max(yh, Math.floor(yb - 0.32 * reach)); y < Math.min(T, yb + 0.32 * reach); y++) {
      for (let x = Math.max(0, Math.floor(x0 - reach)); x < Math.min(W, x0 + reach); x++) {
        const d = (Math.hypot(x - x0, (y - yb) / 0.32) - ring) / (1.2 * R)
        const lift = Math.abs(d) < 1 ? Math.round(swell * Math.sin(Math.PI * d)) : 0
        if (!lift) continue
        const n = 4 * (Math.max(yh, Math.min(T - 1, y + lift)) * W + x)
        out.data.set(paint.subarray(n, n + 4), 4 * (y * W + x))
      }
    }
    const seed = Math.floor(hit.t * 1000)
    const chalk = rgb(picture.scene.dust ?? picture.scene.line)
    for (let k = 0; k < 14 * hit.strength; k++) {
      const x = Math.floor(x0 + (hash(seed, k, 11) - 0.5) * R * (1 + 9 * hit.strength * age))
      const y = Math.floor(yb - (1.5 + 4 * hash(seed, k, 12)) * R * hit.strength * age + 5 * R * age * age)
      if (x < 0 || x >= W || y < 0 || y > yb) continue
      const n = 4 * (y * W + x)
      chalk.forEach((c, i) => { out.data[n + i] += (c - out.data[n + i]) * (1 - age / 0.9) })
    }
  }
}

function draw(t) {
  out.data.set(paint)
  bounce(t)
  drawBall(out, ballAt(t, place()), picture.scene)
  ctx.putImageData(out, 0, 0)
}

function tick(now) {
  loop = requestAnimationFrame(tick)
  const t = now / 1000
  const busy = spread || smears.length || moving(t) || landings().some((hit) => t - hit.t < 1)
  if (!busy && now - last < 80) return // at rest, twelve frames a second is plenty
  last = now
  spreadTo(t)
  if (!spread) {
    const top = Math.max(0, Math.min(T - H, Math.floor(scrollY / cell)))
    for (let k = 0; k < (busy ? 3 : 16); k++) stroke((top * W + Math.random() * H * W) | 0)
  }
  smears = smears.filter((s) => t - s.t < 2)
  for (const { x, y, t: at } of smears) {
    if (t - at < 0.4 || Math.random() < 0.6) continue
    const px = Math.round(x + (Math.random() - 0.5) * 2.4 * BRUSH)
    const py = Math.round(y + (Math.random() - 0.5) * 2.4 * BRUSH)
    if (px >= 0 && py >= 0 && px < W && py < T) stroke(py * W + px)
  }
  draw(t)
}

// Pointing at the ball (or touching it) makes it hop; moving over the painting smears it.
function point(event) {
  if (reduce.matches) return
  const t = performance.now() / 1000
  const x = event.clientX / cell
  const y = event.clientY / cell
  const down = scrollY / cell
  const at = ballAt(t, place())
  const over = Math.hypot(x - at.x, y + down - (at.y - (at.h + 1) * at.R)) < 1.4 * at.R
  if (over && (!onBall || event.type === 'pointerdown')) hop(t)
  onBall = over

  const [dx, dy] = pointer ? [x - pointer.x, y - pointer.y] : [0, 0]
  const far = Math.hypot(dx, dy)
  if (event.type === 'pointermove' && !spread && far > 0.3) {
    const steps = Math.min(24, Math.ceil(far / 3))
    const pull = Math.min(PULL, far) / far
    for (let k = 1; k <= steps; k++) {
      const spot = { x: pointer.x + (dx * k) / steps, y: pointer.y + (dy * k) / steps + down, t }
      smear(spot.x, spot.y, dx * pull, dy * pull)
      smears.push(spot)
    }
  }
  pointer = { x, y }
}

export function mountPainting(element) {
  frame = element
  canvas = element.firstElementChild
  ctx = canvas.getContext('2d')
  // The page changed size (the window, the fonts, its words): a new width is painted afresh, all at once, a
  // new length only where it's bare.
  const resize = new ResizeObserver(() => {
    const [width, height] = [W, H]
    if (!view || !fit()) return
    compose()
    if (width !== W || height !== H) {
      recoat()
      spread = null
    }
    if (!spread) fill(0)
    draw(performance.now() / 1000)
  })
  resize.observe(frame)
  resize.observe(frame.parentElement)
  addEventListener('pointermove', point, { passive: true })
  addEventListener('pointerdown', point, { passive: true })
  if (!reduce.matches) loop = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(loop)
    resize.disconnect()
    removeEventListener('pointermove', point)
    removeEventListener('pointerdown', point)
    rest()
    view = paint = W = null
    spread = null
    smears = []
  }
}
