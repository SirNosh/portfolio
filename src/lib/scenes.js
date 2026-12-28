// The paintings. Monet painted one motif over and over in different light, and so do these: the corner of
// a tennis court with its net and a ball on the baseline, seen from a hand's height off the ground, in
// ten lights. Their colours start from his: Impression, Sunrise; the wisteria; Houses of Parliament; the
// haystacks; the poplars; Gare Saint-Lazare; the water lilies.
//
// A scene says what colour each part is, and what stands on the horizon: `far` is given a cell x across
// and h above the horizon and answers with [colour, haze, stroke angle, stroke length, crisp edge?], or
// with nothing where the sky shows. sketch() puts it into the frame and tells painting.js, for any cell, which
// part of the picture it's in and what stroke belongs there.

import { clamp, cloud, hash, lab, mix, noise, smooth } from './brush'

const colours = (...hexes) => hexes.map(lab)

// The colour at t along a run of four, each at its own stop.
const SKY = [0, 0.3, 0.67, 1] // from the top of the frame to the horizon
const GROUND = [0, 0.13, 0.3, 1] // from the horizon to the foot of the first screen, deep by where the words begin
function along(run, stops, t) {
  let k = 1
  while (k < 3 && t > stops[k]) k++
  return mix(run[k - 1], run[k], clamp((t - stops[k - 1]) / (stops[k] - stops[k - 1])))
}

// What stands on the horizon at x across and h up. Trees fade into mist at their feet; `low` and `high`
// are their heights and `width` the breadth of a crown, in cells. A tower's height is a share of the tallest.
const LEAF = 1.2
function trees(x, h, seed, low, high, width, colour, haze) {
  const top = low + (high - low) * cloud(x / width, 0.5, seed)
  return h < top && [colour, haze + 0.3 * (1 - h / top), LEAF, 3]
}
function tower(x, seed, width) {
  let lot = Math.floor(x / width)
  if (x / width - lot < 0.25 + 0.5 * (hash(lot, 1, seed) - 0.5)) lot--
  return hash(lot, 0, seed)
}

const UP = 1.57

const scenes = {
  // Impression, Sunrise: a wet court at dawn, floodlight masts in the mist.
  home: {
    sky: colours('#6d5549', '#7d7065', '#6c736d', '#7a8a84'),
    patch: lab('#5b6f86'),
    warm: lab('#b98263'),
    sun: { x: 0.3, y: 0.38, r: 0.5, colour: lab('#ea5a2c'), glow: lab('#c08562'), spread: 1.1 },
    ground: colours('#75857e', '#4f6866', '#304b4d', '#20363b'),
    cool: lab('#5b6f86'),
    wet: 1,
    far({ W, R, u }, x, h) {
      for (const [at, tall] of [[0.07, 3.3], [0.16, 2.7], [0.42, 2.3]]) {
        const d = Math.abs(x + 0.5 - at * W)
        if ((d < 0.7 && h < tall * R) || (d < 2.2 && Math.abs(h - tall * R) < 0.8)) return [lab('#4a6a66'), 0.5, UP, 4, true]
      }
      return trees(x, h, 8, 0.1 * R, 1.1 * R, 9 * u, lab('#3a544f'), 0.3) || trees(x, h, 5, 0.5 * R, 2.4 * R, 17 * u, lab('#4c665f'), 0.5)
    },
    mesh: lab('#24393a'),
    tape: lab('#e9e0cc'),
    line: lab('#cfcab8'),
    shade: lab('#1d2f3a'),
  },

  // A purple court in spring, after the wisteria, which hangs down over it with the light behind.
  interp: {
    sky: colours('#33264a', '#cbb8cf', '#e6d7ce', '#efe1bb'),
    patch: lab('#c2afd6'),
    warm: lab('#f1dfb8'),
    ground: colours('#a48fb8', '#735593', '#4d3574', '#372457'),
    court: colours('#a98dcd', '#7f5cae', '#5b3f90', '#472e76'),
    cool: lab('#66559f'),
    leaves: colours('#b79fdb', '#cab6e6', '#9f86c9'),
    far({ W, R, u }, x, h) {
      // Clusters on a vine that droops towards the edges of the frame, each lit from the left and hanging to a point.
      const edge = (at) => ((2 * at) / W - 1) ** 2
      for (const [seed, pitch, haze] of [[91, 11 * u, 0], [95, 8 * u, 0.5]]) {
        const lot = Math.floor(x / pitch)
        for (let k = lot - 1; k <= lot + 1; k++) {
          const middle = (k + 0.5 + 0.6 * (hash(k, 0, seed) - 0.5)) * pitch
          const top = R * (3.7 - 0.9 * edge(middle) - 0.5 * hash(k, 3, seed))
          const long = Math.min(top - 0.8 * R, R * (1.3 + 1.5 * hash(k, 1, seed)) * (0.7 + 0.5 * edge(middle)))
          const down = (top - h) / long // 0 at the vine, 1 at the tip
          if (down < 0 || down > 1 || hash(k, 2, seed) < 0.2) continue
          const across = (x + 0.5 - middle) / (0.46 * pitch * Math.sin(Math.PI * Math.sqrt(down)) + 0.4)
          if (Math.abs(across) > 1) continue
          const shade = across + 0.4 * down + 0.8 * (hash(x, Math.floor(h), seed + 2) - 0.5)
          return [lab(shade < -0.35 ? '#c0a9e4' : shade < 0.4 ? '#977bca' : '#6e52a8'), haze, UP, 2, true]
        }
      }
      if (h > R * (3.6 - 0.9 * edge(x) - 0.9 * noise(x / (5 * u), 0, 99))) return [lab(noise(x / (4 * u), h / (2 * u), 98) > 0.6 ? '#5f6b4a' : '#4c3b6e'), 0.1, 0.4, 4, true]
      return trees(x, h, 101, 0.1 * R, 0.9 * R, 8 * u, lab('#7a8a6e'), 0.1) || trees(x, h, 103, 0.5 * R, 1.8 * R, 17 * u, lab('#aa9dbf'), 0.3)
    },
    mesh: lab('#33244f'),
    tape: lab('#f5ecdf'),
    line: lab('#e3d8e8'),
    shade: lab('#2c194c'),
  },

  // A hard court at night, under lights, a city behind it.
  evals: {
    sky: colours('#181d3c', '#2a3062', '#514a7e', '#9a7480'),
    patch: lab('#38498a'),
    warm: lab('#614f82'),
    lamps: { at: [[0.06, 3.6], [0.385, 3.2]], colour: lab('#fff4d2'), glow: lab('#cfc9dc') },
    ground: colours('#4a7a78', '#2c5363', '#1c3556', '#152148'),
    court: colours('#5f86bd', '#3d64a4', '#2c5192', '#213f75'),
    cool: lab('#3a4a92'),
    wet: 0.4,
    far({ W, R, u }, x, h) {
      if (this.lamps.at.some(([at, tall]) => Math.abs(x + 0.5 - at * W) < 0.6 && h < tall * R)) return [lab('#232a52'), 0, UP, 5, true]
      const window = (x & 1) && (Math.floor(h) & 1)
      const lit = (seed) => window && hash(x, Math.floor(h), seed)
      if (h < (0.35 + 1.5 * tower(x, 14, 8 * u) ** 1.5) * R) return [lab(lit(4) > 0.68 ? '#eebf7c' : '#1a2142'), 0, UP, window ? 0.5 : 3, true]
      if (h < (0.7 + 2.9 * tower(x, 21, 10 * u) ** 2.2) * R) return [lab(lit(5) > 0.8 ? '#c99478' : '#2c3260'), 0.06, UP, window ? 0.5 : 3, true]
    },
    mesh: lab('#12183a'),
    tape: lab('#f2ecdc'),
    line: lab('#dcdccf'),
    shade: lab('#10183a'),
  },

  // Grass and fog, after Houses of Parliament, a church on the hill.
  agents: {
    sky: colours('#454f68', '#8f99a9', '#a3a5b4', '#b7b3b6'),
    patch: lab('#7f8fb0'),
    warm: lab('#c9aeb0'),
    sun: { x: 0.34, y: 0.42, r: 0.6, colour: lab('#f3dcb4'), glow: lab('#d8bfae'), spread: 1.6 },
    ground: colours('#8a9f74', '#5d7f53', '#30523d', '#203f33'),
    cool: lab('#55797a'),
    grass: true,
    far({ W, R, u }, x, h) {
      const d = Math.abs(x + 0.5 - 0.13 * W) / R
      const up = h / R
      if ((up < 1.8 && d < 0.5) || (up >= 1.8 && up < 3.9 && d < 0.4 * (1 - (up - 1.8) / 2.1))) return [lab('#55718c'), 0.1, UP, 5, true]
      return trees(x, h, 25, 0.3 * R, 1.5 * R, 10 * u, lab('#476b72'), 0.1) || trees(x, h, 27, 0.9 * R, 2.9 * R, 19 * u, lab('#5c8293'), 0.3)
    },
    mesh: lab('#2d4a4a'),
    tape: lab('#f0eadc'),
    line: lab('#dfe0d2'),
    shade: lab('#1f3b45'),
  },

  // Clay at the end of the day, after the haystacks.
  rl: {
    sky: colours('#6a4f2f', '#c29a5e', '#d9a968', '#e0a878'),
    patch: lab('#b98a86'),
    warm: lab('#e3bf78'),
    sun: { x: 0.36, y: 0.5, r: 0.66, colour: lab('#fbe7a6'), glow: lab('#efc27c'), spread: 2 },
    ground: colours('#cf8250', '#ab5832', '#77392a', '#592b24'),
    cool: lab('#8d5a68'),
    far({ W, R, u }, x, h) {
      const d = Math.abs(x + 0.5 - 0.14 * W) / R
      const up = h / (4.3 * R)
      const arch = up < 0.15 && d < 0.55 * Math.sqrt(1 - (up / 0.15) ** 2)
      if (up < 1 && d < Math.max(0.5 / R, 1.05 * (1 - up) ** 2.4) && !arch) return [lab('#84606a'), 0.26, UP, 3, true]
      return trees(x, h, 35, 0.2 * R, 1.3 * R, 8 * u, lab('#6b5a34'), 0.05) || trees(x, h, 37, 0.7 * R, 2.2 * R, 15 * u, lab('#8f7440'), 0.2)
    },
    mesh: lab('#5a3a34'),
    tape: lab('#f7ecd2'),
    line: lab('#ecd9bd'),
    shade: lab('#4a2440'),
    dust: lab('#e0a070'),
  },

  // Midday, blue on blue.
  architectures: {
    sky: colours('#335690', '#6b91c4', '#96b1d2', '#dcc3b4'),
    patch: lab('#d3aeb0'),
    warm: lab('#8fb0d6'),
    sun: { x: 0.24, y: 0.36, r: 0.6, colour: lab('#fffbe2'), glow: lab('#e9e3cf'), spread: 2 },
    ground: colours('#7fb2cf', '#4a89b7', '#224d7a', '#1a3f69'),
    court: colours('#5d8ccb', '#356bb4', '#224d90', '#173665'),
    cool: lab('#2b6683'),
    far({ R, u }, x, h) {
      const gums = trees(x, h, 45, 0.15 * R, 1.25 * R, 7 * u, lab('#4f6f5c'), 0)
      if (gums) return gums
      if (h < (0.5 + 3.1 * tower(x, 47, 9 * u) ** 2.4) * R) return [lab('#7d90b8'), 0.3, UP, 4, true]
      return trees(x, h, 49, 0.5 * R, 1.7 * R, 13 * u, lab('#6d8f86'), 0.25)
    },
    mesh: lab('#1f3a66'),
    tape: lab('#fbf4e4'),
    line: lab('#eef0ea'),
    shade: lab('#1a2f6a'),
  },

  // Indoors, after Gare Saint-Lazare: an iron roof, a glazed end wall, and steam.
  work: {
    sky: colours('#36454e', '#a9b3b6', '#c3c8c6', '#8fa0a8'),
    patch: lab('#8ea3b5'),
    warm: lab('#dcd6c8'),
    ground: colours('#7b8c84', '#546a68', '#32454b', '#222f37'),
    cool: lab('#4a6276'),
    wet: 0.8,
    far({ W, R, u }, x, h, y) {
      const roof = h - 3.1 * R
      if (roof > 0) return [lab(roof % R < 1.1 ? '#22303a' : '#3a4c55'), 0, 0, 7, true]
      if (Math.floor((8 * (x + 1)) / W) > Math.floor((8 * x) / W)) return [lab('#2a3942'), 0.15, UP, 3, true]
      const steam = smooth(0.36, 0.66, cloud(x / (17 * u), y / (8 * u), 52)) * smooth(3.2 * R, 0.8 * R, h)
      const houses = h < (0.5 + 1.3 * tower(x, 57, 10 * u)) * R
      if (houses || steam > 0) return [mix(lab(houses ? '#7288a0' : '#aebbc2'), lab('#e6e7e2'), steam), houses ? 0.1 : 1 - steam, 0.5, 4]
    },
    mesh: lab('#26323a'),
    tape: lab('#eee9dc'),
    line: lab('#cfd2c8'),
    shade: lab('#1c2833'),
  },

  // Autumn, after the poplars: a row of them going away, their leaves on the court.
  elsewhere: {
    sky: colours('#4a5579', '#93a0c0', '#b3b8cc', '#d8cbbd'),
    patch: lab('#7f94c4'),
    warm: lab('#dcc3b6'),
    ground: colours('#b0a26c', '#827642', '#544a2a', '#413623'),
    cool: lab('#5f5678'),
    leaves: colours('#d9a24a', '#c9743a', '#b9a659'),
    far({ R, F, xb, u }, x, h) {
      for (let k = 0; k < 10; k++) {
        const m = F / (46 * 1.15 ** k) // cells per metre at this tree
        const up = h / m / (7.4 - 1.2 * hash(k, 3, 66)) // 0 at its foot, 1 at its tip
        const d = (x + 0.5 - xb) / m + 31 - 1.5 * (hash(k, 2, 66) - 0.5) - 0.5 * up * up // leaning in the wind
        if (up > 1) continue
        if (up > 0.12 && Math.abs(d) < 1.15 * Math.sin(Math.PI * up ** 0.7) * (0.75 + 0.45 * noise(h / 3, k, 67)) + 0.3 / m) {
          const dab = hash(x, Math.floor(h), 7) + 0.5 * d
          return [lab(dab > 0.75 ? '#8d6a72' : dab > 0.35 ? '#c98a45' : '#dcb45c'), 0.05 + 0.05 * k, 1.1, 2]
        }
        if (Math.abs(d) < 0.5 / m && up < 0.4) return [lab('#6d5460'), 0.05 + 0.05 * k, UP, 3, true]
      }
      return trees(x, h, 65, 0.15 * R, 0.9 * R, 9 * u, lab('#7c7a4c'), 0.05) || trees(x, h, 69, 0.5 * R, 1.7 * R, 21 * u, lab('#8c93a8'), 0.3)
    },
    mesh: lab('#3c3f3a'),
    tape: lab('#f1ebdd'),
    line: lab('#dfdac8'),
    shade: lab('#2b2a44'),
  },

  // The court as the lily pond, after the water lilies.
  writing: {
    sky: colours('#243d3a', '#3b5c4b', '#527258', '#587a72'),
    patch: lab('#6a8a5e'),
    warm: lab('#71895a'),
    ground: colours('#5f8a8c', '#436e8c', '#2a4672', '#223763'),
    cool: lab('#565390'),
    wet: 0.6,
    pond: true,
    far({ R, u, net }, x, h) {
      // The footbridge, whole, in the room to the left of the net: its deck, its rails and the posts between.
      const half = Math.min(6.5 * R, 0.46 * net.post)
      const d = (x + 0.5 - net.post) / half + 1.15 // -1 to 1 from end to end
      const tall = Math.max(4, 0.15 * half)
      const over = h - 0.6 - 0.19 * half * (1 - d * d)
      if (Math.abs(d) < 1 && over > -1 && over < tall) {
        const rail = over > tall - 1
        const post = Math.floor(5 * (d + 1 / half) + 0.5) > Math.floor(5 * d + 0.5)
        if (over < 0 || rail || post || Math.abs(over - 0.48 * tall) < 0.5) return [lab(rail ? '#a5cdbd' : over < 0 ? '#4d7f8c' : '#7fb0ac'), 0.1, post ? UP : 0, 3, true]
      }
      const willow = noise(x / (3 * u), 0, 71)
      if (willow > 0.6 && h > (0.6 + 2.6 * noise(x / 7, 0, 72)) * R) return [lab(willow > 0.74 ? '#86a062' : '#668a5e'), 0.25, UP, 7]
      return trees(x, h, 73, 0.4 * R, 1.5 * R, 8 * u, lab('#345546'), 0) || trees(x, h, 74, 1.2 * R, 3.2 * R, 14 * u, lab('#4a705a'), 0.1)
    },
    mesh: lab('#23433f'),
    tape: lab('#eef0e0'),
    line: lab('#a9bfd0'),
    shade: lab('#1f2f5a'),
  },

  // Dusk, the sun going down.
  contact: {
    sky: colours('#514f7c', '#7c6b94', '#b57f8c', '#e5a274'),
    patch: lab('#8f7ba6'),
    warm: lab('#d98f80'),
    sun: { x: 0.2, y: 0.84, r: 0.75, colour: lab('#f7803c'), glow: lab('#eda06c'), spread: 1.8 },
    ground: colours('#a98a98', '#6d6188', '#46416c', '#2f2c50'),
    cool: lab('#6676a8'),
    wet: 0.75,
    far({ R, u }, x, h) {
      return trees(x, h, 85, 0.1 * R, R, 11 * u, lab('#4a4468'), 0.05) || trees(x, h, 87, 0.3 * R, 1.7 * R, 21 * u, lab('#6f5f88'), 0.25)
    },
    mesh: lab('#2c2850'),
    tape: lab('#f6e6d2'),
    line: lab('#d9c9c8'),
    shade: lab('#262350'),
  },
}

// Where things are in a frame of W × H cells, the same in every picture, so only the world around the court
// changes: the ball's radius R and its place on the baseline (xb across, its foot at yb), the horizon yh,
// F, a metre in cells at the ball, a metre away, and the net, from its post on across the frame. The net is
// 12.9 m off, where a metre is m cells, a metre high and dead straight. (A real one dips 15 cm to its middle,
// but in cells this big that's a crooked net.) The words begin just under the baseline (.opening in
// page.css); in a tall frame it's all higher up. `bar` is the height of the page's top bar.
const EYE = 0.12 // how far the eye is off the ground, in metres
export function layout(W, H, bar) {
  const tall = W < H
  const R = Math.min(0.06 * H, 0.072 * W)
  const F = 30 * R
  const yh = Math.round(H * (tall ? 0.2 : 0.31))
  const xb = W * (tall ? 0.68 : 0.78)
  const m = F / 12.9
  const foot = yh + EYE * m
  const net = { post: xb - 2.5 * m, foot, top: Math.round(foot - m), tape: Math.max(1, Math.round(0.085 * m)) }
  return { W, H, R, F, yh, xb, yb: yh + EYE * F, bar, net, u: R / 8 }
}

// The parts of a picture. A stroke stays inside the part it starts in, so edges hold.
const [AIR, FAR, FLOOR, LINE, SUN, GLINT, TAPE, POST] = [0, 1, 2, 3, 4, 5, 6, 7]
export const NET = 8

export function sketch(id, view) {
  const scene = scenes[id]
  const { W, H, R, F, yh, xb, bar, net, u } = view
  const { lamps } = scene

  // What stands on the horizon is drawn to a scale S that keeps the tallest of it under the page's top bar.
  const S = Math.min(R, (yh - 1.3 * bar) / 4)
  const distant = { ...view, R: S, F: 30 * S, u: S / 8 }

  const sun = scene.sun && { ...scene.sun, x: Math.round(scene.sun.x * W) + 0.5, y: Math.round(scene.sun.y * yh) + 0.5, r: Math.round(scene.sun.r * R) + 0.3 }
  const inSun = (x, y) => sun && Math.hypot(x + 0.5 - sun.x, y + 0.5 - sun.y) < sun.r

  // A cell of the ground, in metres: Z away from the eye, X across from the ball. The court is to the
  // right of X = -0.17 and beyond Z = 1.
  const place = (x, y) => {
    const Z = (EYE * F) / (y + 0.5 - yh)
    return [Z, ((x + 0.5 - xb) * Z) / F]
  }
  const sideline = (Z, X) => Math.abs(X + 0.172) < 0.018 && Z > 0.96 && Z < 11.5
  const painted = (Z, X, y) =>
    (Math.abs(Z - 1) < 0.04 && X > -0.19) || sideline(Z, X) || (X > -0.17 && Math.abs(y + 0.5 - yh - (EYE * F) / 6.5) < 0.5)

  // The sun, or the lamps, on a wet court: level dashes on every other row, wider towards us, and gone
  // before the words begin.
  const lights = !scene.wet ? [] : sun ? [sun] : lamps ? lamps.at.map(([at]) => ({ x: at * W, colour: lamps.colour })) : []
  function glint(x, y) {
    const t = (y - yh) / (H - yh)
    if (t > 0.24 || (y - yh) % 2 === 0) return undefined
    const half = R * (0.12 + 2.2 * t) * (0.35 + 0.9 * hash(3, y, 31))
    return lights.find((light) => Math.abs(x + 0.5 - light.x - 0.4 * R * Math.sin(1.7 * y)) < half)
  }

  function part(x, y) {
    if (y < net.foot) {
      if (Math.abs(x + 0.5 - net.post) < 0.7 && y >= net.top - 1) return POST
      if (x >= net.post && y >= net.top) return y < net.top + net.tape ? TAPE : NET
    }
    if (y < yh) {
      if (inSun(x, y)) return SUN
      if (lamps?.at.some(([at, tall]) => Math.abs(x + 0.5 - at * W) < 3 && Math.abs(y + 0.5 - yh + tall * S) < 1.5)) return SUN
      return scene.far(distant, x, yh - y - 0.5, y)?.[4] ? FAR : AIR
    }
    if (painted(...place(x, y), y)) return LINE
    return glint(x, y) ? GLINT : FLOOR
  }

  function sky(x, y) {
    let k = along(scene.sky, SKY, y / yh + 0.4 * (cloud(x / (45 * u), y / (14 * u), 1) - 0.5))
    k = mix(k, scene.patch, 0.6 * smooth(0.48, 0.74, cloud(x / (38 * u), y / (11 * u), 3)))
    k = mix(k, scene.warm, 0.55 * smooth(0.5, 0.72, cloud(x / (30 * u), y / (7 * u), 4)) * (1 - 0.7 * (y / yh)))
    if (inSun(x, y)) return sun.colour
    if (sun) k = mix(k, sun.glow, 0.7 * Math.exp(-Math.max(0, Math.hypot(x - sun.x, y - sun.y) - sun.r) / (sun.spread * R)))
    lamps?.at.forEach(([at, tall]) => {
      k = mix(k, lamps.glow, 0.6 * Math.exp(-Math.hypot((x - at * W) / 1.4, y - yh + tall * S) / (0.75 * S)))
    })
    return k
  }

  // The stroke that belongs at a cell: its colour, angle, length and how far its colour may stray.
  function stroke(x, y, zone) {
    let colour
    let angle = -0.4 + 1.3 * (noise(x / 25, y / 12, 9) - 0.5)
    let length = 7
    let stray = 1
    if (y < yh) {
      colour = sky(x, y)
      const far = scene.far(distant, x, yh - y - 0.5, y)
      if (far && !inSun(x, y)) {
        colour = mix(far[0], colour, zone === NET ? 0.45 + 0.55 * far[1] : far[1]) // the net veils what's behind it
        angle = far[2]
        length = far[3]
      }
      colour = mix(colour, scene.sky[0], 0.9 * smooth(2.7 * bar, 0.7 * bar, y)) // deep and plain behind the bar's words
    } else {
      const t = (y - yh) / (H - yh)
      const near = Math.min(1, t)
      const [Z, X] = place(x, y)
      const run = scene.court && X > -0.17 && Z > 1 ? scene.court : scene.ground
      colour = along(run, GROUND, t + 0.2 * (cloud(x / (34 * u), y / (5 * u), 21) - 0.5))
      colour = mix(colour, scene.cool, 0.4 * smooth(0.48, 0.72, cloud(x / (26 * u), y / (3.5 * u), 22)) * (1 - 0.5 * near))
      // Its hue wanders while its lightness holds, so it's never flat and the words on it stay clear.
      colour = [colour[0], colour[1] + 0.046 * (cloud(x / (36 * u), y / (13 * u), 61) - 0.5), colour[2] + 0.056 * (cloud(x / (29 * u), y / (10 * u), 64) - 0.5)]
      angle = 0.14 * (noise(x / 20, y / 6, 12) - 0.5)
      length = 9
      if (scene.grass) {
        // Mown in stripes, away and back.
        colour = mix(colour, lab(Math.floor((X + 40) / 0.55) & 1 ? '#7f9a5a' : '#2f5a4c'), 0.16 * (1 - 0.6 * near))
        angle = UP
        length = 1.5 + 3 * near
        stray = 1.3
      }
      if (scene.wet && t < 0.8) {
        // The sky, upside down in the wet.
        const mirror = sky(x + 3 * Math.sin(y * 1.9), Math.max(0, yh - (y - yh) * 1.2))
        colour = mix(colour, mirror, 0.4 * scene.wet * (1 - t / 0.8) ** 1.4 * smooth(0.3, 0.6, noise(x / 9, y / 1.4, 24)))
      }
      // Below the court the paint is deeper and calmer, so the words on it are easy to read.
      const calm = smooth(0.2, 0.45, t)
      colour = [colour[0] * (1 - 0.2 * calm), colour[1], colour[2]]
      stray *= 1 - 0.5 * calm
      // What's scattered about thins out where the words are: down the page and, on a wide one, to the left.
      const quiet = smooth(0.17, 0.29, t) * (W < H ? 1 : smooth(0.8, 0.68, x / W))
      if (scene.pond && zone === FLOOR && noise(x / (15 * u), (y - yh) / (3.2 * u) + 40, 78) + 0.25 * noise(x / 4, y / 1.3, 79) > 0.78) {
        // Lily pads, in rafts, and now and then a flower.
        const flower = Math.random() < 0.09 * (1 - quiet)
        const pad = lab(Math.random() < 0.5 ? '#5f8f74' : '#86b09c')
        colour = flower ? lab(Math.random() < 0.6 ? '#dfa5b9' : '#efe6d2') : mix(colour, pad, 0.75 - 0.66 * quiet)
        length = flower ? 1 : 4
      }
      if (scene.leaves && zone === FLOOR && Math.random() < 0.012 * (1 - quiet)) {
        colour = scene.leaves[Math.floor(3 * Math.random())]
        length = 1 + 2 * near
      }
      // Laid afresh each time, so it glitters.
      if (zone === GLINT && Math.random() < 0.8) [colour, length, stray] = [mix(colour, glint(x, y).colour, lamps ? 0.6 : 0.85), 3, 0.8]
      if (zone === LINE) {
        colour = mix(colour, scene.line, (0.72 - 0.35 * smooth(1, 8, Z)) * (0.55 + 0.6 * noise(x / 6, y / 2, 41)))
        length = 6
        if (sideline(Z, X) && Z > 1.05) angle = Math.atan2(yh - y, xb - x)
      }
    }
    if (zone === SUN) [colour, angle, length, stray] = [lamps ? lamps.colour : sun.colour, 0, 1, 0.6]
    if (zone === NET) [colour, angle, length] = [mix(colour, scene.mesh, 0.4), UP, 2]
    if (zone === TAPE) [colour, angle, length, stray] = [mix(colour, scene.tape, 0.92), 0, 1, 0.7]
    if (zone === POST) [colour, angle, length, stray] = [mix(scene.mesh, colour, 0.1), UP, 3, 0.8]
    return { colour, angle, length, stray }
  }

  return { scene, part, stroke }
}
