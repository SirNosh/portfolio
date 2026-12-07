// The hero: a grass court at night, drawn live at a few thousand pixels and shown large with hard
// edges, so it reads as a hyper-pixelated film. A ball drops in, bounces as in Wimbledon's bounce test
// (a ball dropped on the grass and its rebound measured) and settles on the baseline. Pointing at it
// makes it hop in place, now and then with a twirl; it never leaves.
// One scene drives every canvas that shows it (the hero and its copy at the foot of the page), so the
// copy is always in the hero's state and the loop has no seam.

const FPS = 24
const G = 70 // gravity in ball radii per second², slowed for the film
const SEAM = 1.1 // the seam is where p.z = SEAM (p.x² − p.y²) on the unit ball: two halves, one curve
const DEPTH = 30 // the camera's distance from the ball, in ball radii (about a metre)

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const scene = { born: null, motion: null, impacts: [], still: 0, ready: 0 }
const views = new Set()
let loop = 0
let last = 0

// Colours, 0–1: the page's ground, the soil under the grass, a lit blade's tip, the painted lines, felt,
// the seam, the floodlight's beam, the halation round the ball (the page's red-orange) and its teal
// backlight.
const GROUND = [0.063, 0.071, 0.086]
const SOIL = [0.12, 0.2, 0.13]
const BLADE = [0.36, 0.58, 0.3]
const CHALK = [0.88, 0.87, 0.8]
const FELT = [0.8, 0.86, 0.24]
const CREAM = [0.93, 0.9, 0.82]
const BEAM = [0.9, 0.84, 0.7]
const GLOW = [1, 0.29, 0.17]
const TEAL = [0.05, 0.5, 0.46]
const LIGHT = norm([-0.45, 0.85, 0.35]) // towards the floodlight, up and to the left (y up, z to us)

function norm([x, y, z]) {
  const l = Math.hypot(x, y, z)
  return [x / l, y / l, z / l]
}

// A repeatable random number in [0, 1) for a pixel (and a tick, to make it twinkle).
function hash(x, y, z = 0) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const ease = (s) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, s)))) / 2

// Rotations, row-major 3×3.
const rotY = (a) => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)]
const rotZ = (a) => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1]
function mul(a, b) {
  const m = []
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j])
  return m
}
const BASE_T = rotY(1.2) // the ball's resting turn (camera → felt), chosen so the seam crosses its face

// A ball's flight from height h going up at v, solved ahead: the legs between bounces. Each bounce
// keeps e of the speed; it rests once a bounce would be too small to see.
function flight(t, h, v, e) {
  const legs = []
  let impact = 0
  for (;;) {
    const hit = Math.sqrt(v * v + 2 * G * h)
    const span = (v + hit) / G
    legs.push({ t, h, v, span, impact })
    t += span
    impact = hit
    v = hit * e
    h = 0
    if (v < 2.5) return { t0: legs[0].t, legs, end: t }
  }
}

// Where the ball is: height above the grass, offset from its resting place (both in radii), how far it
// has rolled and twirled, and how squashed it is just after a bounce.
function ballAt(now) {
  const m = scene.motion
  const b = { h: 0, x: 0, twirl: 0, squash: 0 }
  if (!m) return b
  if (now >= m.end) {
    scene.motion = null
    return b
  }
  const leg = m.legs.find((l) => now < l.t + l.span)
  const tau = Math.max(0, now - leg.t)
  b.h = leg.h + leg.v * tau - (G * tau * tau) / 2
  if (leg.impact) b.squash = Math.max(0, 1 - tau / 0.07) * Math.min(1, leg.impact / 25)
  const s = Math.max(0, now - m.t0)
  if (m.from === 'sky') b.x = 2 * Math.PI * Math.exp(-s / 0.55) // comes in from the right, rolling a whole turn
  b.twirl = m.twirl * ease(s / m.legs[0].span)
  return b
}

// Set off a motion, noting ahead where and how hard each bounce lands, for the grass and the line.
function move(motion) {
  scene.motion = motion
  const roll = (at) => (motion.from === 'sky' ? 2 * Math.PI * Math.exp(-(at - motion.t0) / 0.55) : 0)
  scene.impacts = scene.impacts
    .filter((hit) => motion.t0 - hit.t < 1)
    .concat(motion.legs.filter((leg) => leg.impact).map((leg) => ({ t: leg.t, x: roll(leg.t), s: leg.impact })))
}

function start(now) {
  if (reduce.matches) {
    // One still frame, the same in every canvas.
    scene.born = -Infinity
    scene.still = now
    return
  }
  scene.born = now
  // From 11 radii up, above the frame on a laptop or a phone.
  move({ ...flight(now / 1000 + 0.6, 11, 0, 0.58), from: 'sky', twirl: 0 })
  scene.ready = 1000 * (scene.motion.t0 + 0.95 * (scene.motion.end - scene.motion.t0))
}

// When the opening drop is 95% over, in performance.now() time: the hero's text waits for it on the
// first load (page.js). 0 on a still frame.
export const dropOver = () => scene.ready

function hop(now) {
  if (scene.motion || reduce.matches) return
  const long = Math.random() < 0.4
  move({ ...flight(now / 1000, 0, long ? 21 : 13, 0.55), twirl: long ? 2 * Math.PI : 0 })
}

// The frame's shape: on a phone the ball sits higher, above the text; the horizon is 4.5 radii over
// the ball's foot, as from a camera low on the grass.
function layout(W, H) {
  const tall = W < H
  const R = Math.min(0.1 * H, 0.09 * W)
  const yc = H * (tall ? 0.42 : 0.62)
  return { W, H, R, xr: W * (tall ? 0.62 : 0.78), yc, yh: yc - 4.5 * R }
}

function ballCentre(view, b) {
  const sy = 1 - 0.2 * b.squash
  return [view.xr + b.x * view.R, view.yc - (b.h + sy) * view.R, 1 + 0.14 * b.squash, sy]
}

// Ordered dithering (a 4×4 Bayer matrix), so light falls off in pixel steps, as in pixel art.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const steps = (v, n, px, py) => Math.floor(v * n + BAYER[((py & 3) << 2) | (px & 3)]) / n

function put(data, i, r, g, b) {
  data[i] = r * 255
  data[i + 1] = g * 255
  data[i + 2] = b * 255
  data[i + 3] = 255
}

function paint(view, now) {
  const { W, H, R, xr, yc, yh, img, glowImg, mask, light, shade, lineAt, across } = view
  const data = img.data
  const glow = glowImg.data
  glow.fill(0)
  mask.fill(0)
  const t = now / 1000
  const b = ballAt(t)
  const [bx, by, sx, sy] = ballCentre(view, b)
  const turn = mul(mul(BASE_T, rotZ(b.x)), rotY(-b.twirl))
  const age = (now - scene.born) / 1000
  const tick = Math.floor(t * 8)
  const top = Math.max(0, Math.ceil(yh + 0.5))
  // The floodlight's beam, from above the frame on the left down to the ball.
  const sxl = xr - 0.55 * W
  const syl = -0.5 * H
  const ux = xr - sxl
  const uy = yc - syl
  const ul = Math.hypot(ux, uy)
  // The ball's shadow: a thin dark sliver on the grass that widens and fades as it rises.
  const shx = bx + R * (0.25 + 0.35 * b.h)
  const shy = yc + 0.1 * R
  const shrx = R * (1.05 + 0.2 * b.h)
  const shry = R * (0.28 + 0.03 * b.h)
  const shk = 0.8 / (1 + 0.6 * b.h)

  // First the ground under the blades (soil and their shaded bases), the beam's haze and the ball.
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const x = px + 0.5
      const y = py + 0.5
      const n = py * W + px
      let r = GROUND[0]
      let g = GROUND[1]
      let bl = GROUND[2]

      if (py >= top) {
        // The grass, in perspective: X across and Z away, in ball radii from the ball's foot.
        const z = (yc - yh) / (y - yh)
        const X = ((x - xr) * z) / R
        const Z = DEPTH * (z - 1)
        const lit = Math.exp(-(X * X) / 26 - (Z * Z) / (Z > 0 ? 300 : 40))
        const qx = (x - shx) / shrx
        const qy = (y - shy) / shry
        const q = qx * qx + qy * qy
        const line = (Math.abs(Z) < 1.5 && X > -5.7) || (Math.abs(X + 5) < 0.7 && Z > -1.5)
        light[n] = lit
        shade[n] = q < 1 ? 1 - shk * (1 - q) : 1
        lineAt[n] = line ? 1 : 0
        across[n] = X
        // Mowing stripes: blades laid towards the camera look darker than those laid away.
        if (!line && Math.floor((Z + 600) / 10) & 1) lineAt[n] = 2
        const k = steps(lit * shade[n] * (line ? 0.95 : 0.35), 6, px, py)
        const under = line ? CHALK : SOIL
        r += under[0] * k
        g += under[1] * k
        bl += under[2] * k
      }

      // Haze in the beam, in three dithered steps. It fades out over the top third of the frame, so
      // the court rises out of the page's ground instead of starting at an edge (the page's foot runs
      // into the copy of it).
      const ax = x - sxl
      const ay = y - syl
      const along = (ax * ux + ay * uy) / ul
      const off = Math.abs(ax * uy - ay * ux) / ul
      const width = 0.03 * W + 0.2 * along
      const haze = 0.045 * steps(Math.exp(-((off / width) ** 2)) * Math.min(1, along / (0.6 * ul)) * ease(y / (0.35 * H)), 3, px, py)
      r += BEAM[0] * haze
      g += BEAM[1] * haze
      bl += BEAM[2] * haze

      // The ball.
      const dx = (x - bx) / (R * sx)
      const dy = (y - by) / (R * sy)
      const d2 = dx * dx + dy * dy
      if (d2 < 1) {
        const nx = dx
        const ny = -dy
        const nz = Math.sqrt(1 - d2)
        const fx = turn[0] * nx + turn[1] * ny + turn[2] * nz
        const fy = turn[3] * nx + turn[4] * ny + turn[5] * nz
        const fz = turn[6] * nx + turn[7] * ny + turn[8] * nz
        // Distance from the seam, evened out by how steeply its function climbs there.
        const seam = Math.abs(fz - SEAM * (fx * fx - fy * fy)) / Math.sqrt(1 + 4 * SEAM * SEAM * (fx * fx + fy * fy))
        let felt = FELT
        let fuzz = 0.86 + 0.28 * hash(Math.floor(fx * 9) + 20, Math.floor(fy * 9) + 20, Math.floor(fz * 9) + 20)
        if (seam < 0.085) {
          felt = CREAM
          fuzz = 1
        } else if (seam < 0.125) {
          fuzz *= 0.72
        }
        const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2])
        if (lam > 0.55 && hash(px, py, tick) > 0.96) fuzz *= 1.3
        const tone = (0.1 + 1.05 * lam) * fuzz
        const rim = 0.6 * (1 - nz) ** 3 * Math.max(0, 0.7 * nx - 0.1 * ny + 0.3)
        r = felt[0] * tone + TEAL[0] * rim
        g = felt[1] * tone * 0.97 + TEAL[1] * rim
        bl = felt[2] * tone * 0.9 + TEAL[2] * rim
        mask[n] = 1
        put(glow, 4 * n, r, g, bl)
      } else {
        const d = Math.sqrt(d2)
        if (d < 2.6) {
          const halo = 0.2 * Math.exp(-(d - 1) / 0.3)
          r += GLOW[0] * halo
          g += GLOW[1] * halo
          bl += GLOW[2] * halo
          // Loose felt at the edge, catching the light now and then.
          if (d < 1.1 && hash(px, py, tick) > 0.55) {
            r = r * 0.4 + FELT[0] * 0.45
            g = g * 0.4 + FELT[1] * 0.45
            bl = bl * 0.4 + FELT[2] * 0.45
          }
        }
      }
      put(data, 4 * n, r, g, bl)
    }
  }

  // Then the blades, far rows first, so nearer ones stand in front. A blade rooted behind the ball's
  // foot goes behind the ball; one rooted in front of it covers the ball's foot, so it sits in the grass.
  const front = yc + 0.6
  const grounded = b.h < 0.35
  const footX = b.x
  const recent = scene.impacts.filter((hit) => t - hit.t >= 0 && t - hit.t < 0.9)
  for (let py = top; py < H; py++) {
    const z = (yc - yh) / (py + 0.5 - yh)
    const Z = DEPTH * (z - 1)
    for (let px = 0; px < W; px++) {
      const n = py * W + px
      const lit = light[n] * shade[n]
      const kind = lineAt[n]
      // Every painted blade shows, so a line stays a line; about half the others.
      if (lit < 0.04 || (kind !== 1 && hash(px, py, 3) > 0.45)) continue
      const X = across[n]
      // 8 mm of ryegrass, drawn a little long so a blade is a few pixels tall up close; painted blades
      // are cut the same but drawn shorter, so the line keeps a crisp top edge.
      let len = (((0.18 + 0.32 * hash(px, py, 4)) * R) / z) * (kind === 1 ? 0.5 : 1)
      let lean = (hash(px, py, 5) - 0.5) * 1.2 + 0.6 * Math.sin(0.9 * t + 0.25 * X + 3 * hash(px, py, 6))
      // A bounce flattens the blades round it, splays them outwards, and they spring back.
      for (const hit of recent) {
        const dX = X - hit.x
        const f = Math.min(1, hit.s / 30) * Math.exp(-(t - hit.t) / 0.45) * Math.exp(-(dX * dX + 0.25 * Z * Z) / 12)
        len *= 1 - 0.85 * f
        lean += Math.sign(dX) * 3 * f
      }
      // Resting, the ball presses down the blades under it.
      if (grounded && Math.abs(X - footX) < 1.1 && Math.abs(Z) < 2.5) {
        len *= 0.55
        lean += Math.sign(X - footX) * 0.8
      }
      const blade = kind === 1 ? CHALK : BLADE
      const bright = kind === 2 ? 0.86 : 1.12
      const tall = Math.max(1, Math.round(len))
      for (let k = 0; k < tall; k++) {
        const y = py - k
        const x = px + Math.round((lean * (k + 1)) / tall)
        if (y < 0 || x < 0 || x >= W) continue
        const j = y * W + x
        if (mask[j] && py < front) continue
        const tone = steps(lit * bright * (kind === 1 ? 1 : 0.3 + (0.8 * (k + 1)) / tall), 5, x, y)
        put(data, 4 * j, GROUND[0] + blade[0] * tone, GROUND[1] + blade[1] * tone, GROUND[2] + blade[2] * tone)
        if (kind === 1) put(glow, 4 * j, 0.25 * tone, 0.25 * tone, 0.23 * tone)
        // Dew at a tip, catching the light.
        if (k === tall - 1 && lit > 0.3 && hash(px, py, tick) > 0.99) {
          put(data, 4 * j, 0.95, 0.94, 0.86)
          put(glow, 4 * j, 0.95, 0.94, 0.86)
        }
      }
    }
  }

  // A bounce on the line kicks up its white, which drifts back down like dust.
  for (const hit of recent) {
    const a = t - hit.t
    const strength = Math.min(1, hit.s / 30)
    const count = Math.round(4 + 14 * strength)
    const fade = (1 - a / 0.9) ** 1.5
    const seed = Math.floor(hit.t * 1000)
    for (let k = 0; k < count; k++) {
      const vx = (hash(seed, k, 11) - 0.5) * 5 * R * strength
      const vy = (1.5 + 3 * hash(seed, k, 12)) * R * strength
      const px = Math.floor(xr + hit.x * R + vx * a)
      const py = Math.floor(yc - 0.5 - (vy * a - 2 * R * a * a))
      if (py > yc + 0.5 || px < 0 || py < 0 || px >= W || py >= H) continue
      const j = 4 * (py * W + px)
      put(data, j, data[j] / 255 + CHALK[0] * fade, data[j + 1] / 255 + CHALK[1] * fade, data[j + 2] / 255 + CHALK[2] * fade)
      put(glow, j, CHALK[0] * fade, CHALK[1] * fade, CHALK[2] * fade)
    }
  }

  // Dust drifting down the beam.
  if (age > 1) {
    for (let m = 0; m < 12; m++) {
      const u = (hash(m, 1) + 0.015 * t * (0.5 + hash(m, 2))) % 1
      const along = (0.35 + 0.6 * u) * ul
      const off = (hash(m, 3) - 0.5) * 1.4 * (0.03 * W + 0.2 * along) + 1.5 * Math.sin(0.4 * t + 6 * hash(m, 4))
      const px = Math.floor(sxl + (ux * along - uy * off) / ul)
      const py = Math.floor(syl + (uy * along + ux * off) / ul)
      if (px < 0 || py < 0 || px >= W || py >= H) continue
      const lit = (0.1 + 0.2 * (0.5 + 0.5 * Math.sin(1.7 * t + 9 * hash(m, 5)))) * ease((py + 0.5) / (0.35 * H))
      const j = 4 * (py * W + px)
      data[j] += 255 * lit
      data[j + 1] += 240 * lit
      data[j + 2] += 210 * lit
      put(glow, j, lit, 0.94 * lit, 0.82 * lit)
    }
  }

  // At first the pixels arrive one by one, over a second.
  if (age < 1.3) {
    for (let n = 0; n < W * H; n++) {
      const a = Math.min(1, Math.max(0, (age - 0.7 * hash(n % W, (n / W) | 0, 7)) / 0.5)) ** 3
      const j = 4 * n
      put(data, j, GROUND[0] + (data[j] / 255 - GROUND[0]) * a, GROUND[1] + (data[j + 1] / 255 - GROUND[1]) * a, GROUND[2] + (data[j + 2] / 255 - GROUND[2]) * a)
    }
  }

  view.ctx.putImageData(img, 0, 0)
  view.glowCtx.putImageData(glowImg, 0, 0)
}

function tickAll(now) {
  loop = 0
  if (![...views].some((view) => view.visible) || document.hidden) return
  loop = requestAnimationFrame(tickAll)
  if (now - last < 1000 / FPS - 2) return
  last = now
  views.forEach((view) => view.visible && view.img && paint(view, now))
}

function run() {
  if (!loop && !reduce.matches) loop = requestAnimationFrame(tickAll)
}

// Pointing at the ball (or touching it) makes it hop.
function point(event) {
  const now = performance.now()
  views.forEach((view) => {
    if (!view.visible || !view.img) return
    const rect = view.pixels.getBoundingClientRect()
    const [bx, by] = ballCentre(view, ballAt(now / 1000))
    const x = ((event.clientX - rect.left) / rect.width) * view.W - bx
    const y = ((event.clientY - rect.top) / rect.height) * view.H - by
    const inside = x * x + y * y < (1.4 * view.R) ** 2
    if (inside && (!view.inside || event.type === 'pointerdown')) hop(now)
    view.inside = inside
  })
}

export function mountCourt(pixels, glow) {
  if (scene.born === null) start(performance.now())
  const view = { pixels, ctx: pixels.getContext('2d'), glowCtx: glow.getContext('2d'), visible: false, inside: false }
  views.add(view)

  const size = () => {
    const rect = pixels.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const W = rect.width < 640 ? 90 : 160
    const H = Math.max(1, Math.round((W * rect.height) / rect.width))
    if (W === view.W && H === view.H) return
    pixels.width = glow.width = W
    pixels.height = glow.height = H
    Object.assign(view, layout(W, H), {
      img: view.ctx.createImageData(W, H),
      glowImg: view.glowCtx.createImageData(W, H),
      // Per pixel: is it the ball; the ground's light, the ball's shadow on it, what's painted there
      // (0 grass, 1 a line, 2 a darker stripe) and how far across it is.
      mask: new Uint8Array(W * H),
      light: new Float32Array(W * H),
      shade: new Float32Array(W * H),
      lineAt: new Uint8Array(W * H),
      across: new Float32Array(W * H),
    })
    paint(view, reduce.matches ? scene.still : performance.now())
  }
  const resize = new ResizeObserver(size)
  resize.observe(pixels)
  const seen = new IntersectionObserver(([entry]) => {
    view.visible = entry.isIntersecting
    run()
  })
  seen.observe(pixels)
  if (views.size === 1) {
    addEventListener('pointermove', point, { passive: true })
    addEventListener('pointerdown', point, { passive: true })
    document.addEventListener('visibilitychange', run)
  }

  return () => {
    resize.disconnect()
    seen.disconnect()
    views.delete(view)
    if (!views.size) {
      removeEventListener('pointermove', point)
      removeEventListener('pointerdown', point)
      document.removeEventListener('visibilitychange', run)
      cancelAnimationFrame(loop)
      loop = 0
    }
  }
}
