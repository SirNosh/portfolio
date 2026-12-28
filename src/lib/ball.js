// The tennis ball: how it moves and how it's painted. It drops in from above, bounces and settles on the
// baseline; pointing at it, or changing the scene, makes it hop in place, now and then with a twirl; it
// never leaves.
// Lengths are in ball radii, times in seconds.

import { hash, lab, mix, noise, rgb, smooth } from './brush'

const G = 200 // gravity: real is 290 radii per second², a touch slower reads better at this size
const KEEP = 0.74 // the speed a tennis ball keeps in a bounce (dropped from 2.54 m, it comes back to 1.4 m)
const ROLL = Math.PI // it drops in to the right of its place and rolls half a turn to it

const ball = { motion: null, impacts: [] }

const ease = (s) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, s)))) / 2

// Set off from height h going up at v, solved ahead: the legs between bounces, each with the speed it
// starts on. A bounce also takes some of the sideways speed, so `gone` is the share of the way across
// covered by the leg's start. It rests once a bounce would be too small to see.
function move(t0, h, v, roll, twirl) {
  const legs = []
  let t = t0
  let pace = 1
  let gone = 0
  let impact = 0
  do {
    const hit = Math.sqrt(v * v + 2 * G * h)
    const span = (v + hit) / G
    legs.push({ t, h, v, span, impact, pace, gone })
    t += span
    gone += pace * span
    pace *= 0.8
    impact = hit
    v = hit * KEEP
    h = 0
  } while (v > 7)
  ball.motion = { t0, end: t, legs, across: gone, roll, twirl }
  ball.impacts = ball.impacts.filter((hit) => t0 - hit.t < 1)
  legs.slice(1).forEach((leg) => ball.impacts.push({ t: leg.t, x: roll * (1 - leg.gone / gone), strength: Math.min(1, leg.impact / 55) }))
}

// The ways it moves: dropped in from above the frame, a fall from h above its place, and a hop in place.
export const drop = (now) => move(now, 12, 0, ROLL, 0)
export const fall = (now, h) => move(now, h, 0, 0, 2 * Math.PI)
export function hop(now) {
  if (moving(now)) return
  const long = Math.random() < 0.4
  move(now, 0, long ? 37 : 23, 0, long ? 2 * Math.PI : 0)
}

export const moving = (now) => ball.motion !== null && now < ball.motion.end
export const landings = () => ball.impacts
export const settled = () => ball.motion.t0 + 0.95 * (ball.motion.end - ball.motion.t0)
export function rest() {
  ball.motion = null
  ball.impacts = []
}

// Where it is now, given its place { x, y, R } in the frame, in cells: h is its height off the ground.
export function ballAt(now, home) {
  const at = { ...home, h: 0, roll: 0, twirl: 0, squash: 0 }
  if (!moving(now)) return at
  const { t0, legs, across, roll, twirl } = ball.motion
  const leg = legs.findLast((l) => now >= l.t) ?? legs[0]
  const s = Math.max(0, now - leg.t)
  const v = leg.v - G * s
  at.h = Math.max(0, leg.h + leg.v * s - (G * s * s) / 2)
  // Flattened for a moment by a bounce, drawn out a little by speed.
  at.squash = leg.impact ? Math.max(0, 1 - s / 0.06) * Math.min(1, leg.impact / 45) : 0
  at.squash -= 0.4 * Math.min(1, Math.abs(v) / 70) * (1 - at.squash)
  at.roll = roll * (1 - (leg.gone + leg.pace * s) / across)
  at.x += at.roll * at.R
  at.twirl = twirl * ease((now - t0) / legs[0].span)
  return at
}

// Turns, row-major 3×3, from the camera to the felt.
const turnX = (a) => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)]
const turnY = (a) => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)]
const turnZ = (a) => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1]
const mul = (a, b) => a.map((_, n) => [0, 1, 2].reduce((sum, k) => sum + a[3 * ((n / 3) | 0) + k] * b[3 * k + (n % 3)], 0))
const REST = mul(turnX(0.5), turnZ(Math.PI / 4)) // at rest, both curves of the seam face us

// The seam is where z = SEAM (x² - y²) on the unit ball: two halves, one curve, and 2.6 brings its two
// nearest bends as close as a tennis ball's are.
const SEAM = 2.6
const CREAM = lab('#faf6ea')
const FELT = ['#ebef78', '#dbe64c', '#c0d23c', '#90a843', '#61804d'].map(lab) // lit to shaded
const LIGHT = [-0.49, 0.77, 0.41] // from the upper left, a little behind us

// Paint it over a frame of cells, with its shadow and, where the ground is wet, its reflection. Shadows
// take the colour of the place, never black.
export function drawBall({ data, width, height }, at, { shade, wet = 0 }) {
  const put = (x, y, colour, a) => {
    if (x < 0 || y < 0 || x >= width || y >= height || a <= 0) return
    const n = 4 * (y * width + x)
    rgb(colour).forEach((c, k) => { data[n + k] += (c - data[n + k]) * a })
  }
  const { R, h } = at
  const rx = R * (1 + 0.12 * at.squash)
  const ry = R * (1 - 0.16 * at.squash)
  const cy = at.y - h * R - ry

  // The shadow lies away from the light, and closes in on the ball as it comes down.
  const sx = at.x + R * (0.5 + 0.7 * h)
  const sy = at.y + R * (0.08 + 0.05 * h)
  const sw = R * (1.25 + 0.12 * h)
  const sh = R * (0.34 + 0.02 * h)
  for (let y = Math.floor(sy - sh); y <= sy + sh; y++) {
    for (let x = Math.floor(sx - sw); x <= sx + sw; x++) {
      const q = ((x + 0.5 - sx) / sw) ** 2 + ((y + 0.5 - sy) / sh) ** 2
      put(x, y, shade, (0.75 / (1 + 0.45 * h)) * smooth(1, 0.35, q + 0.25 * (hash(x, y, 3) - 0.5)))
    }
  }
  if (wet) {
    for (let y = Math.ceil(at.y); y < at.y + 3 * R; y++) {
      const d = (y + 0.5 - at.y - h * R) / ry - 1
      if (Math.abs(d) >= 1) continue
      const half = rx * Math.sqrt(1 - d * d)
      const x0 = at.x + 1.4 * Math.sin(1.9 * y)
      for (let x = Math.floor(x0 - half); x < x0 + half; x++) if (hash(x >> 2, y, 8) > 0.42) put(x, y, FELT[3], 0.42 * wet * (1 - (d + 1) / 2.3))
    }
  }

  const turn = mul(mul(REST, turnZ(at.roll)), turnY(-at.twirl))
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
    for (let x = Math.floor(at.x - rx - 1); x <= at.x + rx + 1; x++) {
      let cover = 0 // how much of the cell is ball, in ninths, so its edge is round
      for (let k = 0; k < 9; k++) if (((x + ((k % 3) + 0.5) / 3 - at.x) / rx) ** 2 + ((y + (((k / 3) | 0) + 0.5) / 3 - cy) / ry) ** 2 < 1) cover++
      if (!cover) continue
      let nx = (x + 0.5 - at.x) / rx
      let ny = (cy - y - 0.5) / ry
      const out = Math.max(1, Math.hypot(nx, ny) / 0.985)
      nx /= out
      ny /= out
      const nz = Math.sqrt(1 - nx * nx - ny * ny)
      const [fx, fy, fz] = [0, 3, 6].map((k) => turn[k] * nx + turn[k + 1] * ny + turn[k + 2] * nz)
      // Five flat tones, their edges broken into dabs that turn with the felt.
      const dab = noise(3.2 * fx + 9, 3.2 * fy + 9, 1) + noise(3.2 * fz + 9, 3.2 * fx + 5, 2) - 1
      const tone = Math.max(0, Math.min(4, 1.9 - 2.45 * (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) + 0.55 * dab))
      let colour = FELT[Math.round(tone)]
      // Distance from the seam, evened out by how steeply its function climbs there.
      const seam = Math.abs(fz - SEAM * (fx * fx - fy * fy)) / Math.sqrt(1 + 4 * SEAM * SEAM * (fx * fx + fy * fy))
      if (seam < 0.8 / R) colour = mix(CREAM, colour, 0.12 + 0.3 * smooth(1.4, 3.6, tone))
      put(x, y, mix(colour, shade, 0.05 + 0.33 * smooth(1.7, 4, tone)), cover / 9)
    }
  }
}
