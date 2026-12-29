'use strict'

// One etched portrait, exposed from the cat's pendant. The two moving
// lights and the rotating letterpress globe stay on separate layers.
const { createCanvas } = require('@napi-rs/canvas')
const { sin, cos, min, max, PI, hypot } = Math
const { T, mix, S, E, gate, fade, grad, dot, line, path, star, glow } = require('../Refract/paint.cjs')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { PNG } = require('pngjs')
const ivory = '#fff9e9'
const rad = PI / 180
const carry = f => E(775, 817, f)
const birth = f => E(692, 720, f)

function orb(f) {
  const b = birth(f), u = carry(f)
  const drift = sin(PI * S(729, 781, f))
  return [
    mix(442, 473, b) + 86 * u,
    mix(515, 290, b) - drift * 6 + 72 * u - 8 * sin(PI * u),
    180 * b - 76 * u
  ]
}

function you(f, e) {
  const [sx, sy] = e?.star || [173, 466]
  const [x, y, r] = orb(f)
  const u = E(674, 746, f)
  const a = .87 * (1 - E(712, 776, f))
  return [
    mix(sx, x - (r + 24) * cos(a), u) - 85 * sin(PI * u),
    mix(sy, y + (r + 24) * sin(a), u) - 42 * sin(PI * u)
  ]
}



function polar(x, y, r, a) {
  return [x + r * cos(a), y + r * sin(a)]
}

// The nimbus turns about the unmoving portrait as the seed opens.
function firmament(g, f, p) {
  const bloom = E(673, 733, f)
  const lit = E(696, 742, f)
  const [x, y] = [p.ax - 95 * p.s, p.ay - 190 * p.s]
  const R = 220 + 122 * bloom
  const turn = -.83 + .34 * bloom + .062 * sin(.019 * (f - 721))
  fade(g, S(653, 678, f), () => {
    glow(g, x, y, 1030, 876, '#ffcf89', .16 + .4 * lit)
    glow(g, x, y, 652, 646, '#ffab61', .15 + .27 * lit)
    glow(g, x - 180, y + 88, 625, 605, '#fffdec', .91)
    fade(g, .86 * bloom, () => {
      const warm = grad(g, x, 0, x, 830, '#ad5627', '#e88b3f', '#e49d50', '#bd7a4b00')
      for (let i = 0; i < 32; i++) {
        const a = turn + i * T / 32
        const fall = 1 - .84 * S(722, 814, f) * S(.51, .87, -cos(a))
        const len = ((i % 4 === 0 ? 390 : i % 2 ? 145 : 251) + 50 * sin(i * 7.2)) * bloom * fall
        const tip = R + len
        const d = polar(x, y, tip, a)
        const base = polar(x, y, R + 56, a)
        const h = i % 2 ? .009 : .029
        const q0 = polar(x, y, R + 91, a - h), q1 = polar(x, y, R + 91, a + h)
        path(g, [base, q0, d, q1, base], warm, 1.36)
        path(g, [base, q1, d], warm)
        line(g, polar(x, y, R + 22, a), polar(x, y, tip + 33, a), warm, .84)
        dot(g, ...polar(x, y, tip + 31, a), i % 2 ? 2 : 4, i % 2 ? 2 : 4, warm)
      }
      for (const dr of [-67, -40, 0, 9, 14, 38, 44]) {
        dot(g, x, y, R + dr, R + dr, warm, dr === 9 ? 5 : 1.35)
      }
      // One repeat of the same byte lies between each pair of major rays.
      g.font = '600 20px "Consolas"'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (let i = 0; i < 144; i++) {
        const a = turn + T * i / 144
        if (i % 9 === 0) {
          line(g, polar(x, y, R + 17, a), polar(x, y, R + 36, a), warm, 2.6)
        } else {
          g.save()
          g.translate(...polar(x, y, R + 27, a))
          g.rotate(a + PI / 2)
          g.fillStyle = '#b06b37'
          g.fillText('01001001'[i % 9 - 1], 0, 0)
          g.restore()
        }
      }
      for (let j = 0; j < 12; j++) {
        const a = turn + T * j / 12
        const b = a + PI / 12
        path(g, [polar(x, y, R - 52, a), polar(x, y, R - 4, b), polar(x, y, R - 52, a + PI / 6)], warm, 1.4)
        const pos = polar(x, y, R - 23, a)
        dot(g, ...pos, 8, 8, warm, 1.8)
        dot(g, ...pos, 3.5, 3.5, warm)
      }
    })
    glow(g, x - 200, y - 26, 377, 500, '#fffdea', .95)
  })
}

// The single cel is painted in left profile. Register the heart on
// the same anchor as the preceding shot, without a separate hand layer.
const pose = Object.freeze({ ax: 1000, ay: 421, s: .755 })

function printCharacter(g) {
  const img = PNG.sync.read(readFileSync(join(__dirname, 'dragon-palm-up.png')))
  const cel = createCanvas(img.width, img.height)
  const ctx = cel.getContext('2d')
  const rgba = ctx.createImageData(img.width, img.height)
  rgba.data.set(img.data)
  ctx.putImageData(rgba, 0, 0)
  const k = .962
  g.imageSmoothingQuality = 'high'
  g.drawImage(cel, pose.ax - 1046 * k, pose.ay - 436 * k, img.width * k, img.height * k)
}

// Hand-plotted coastlines on a rotating globe, in longitude / latitude.
// Land behind the limb follows the horizon rather than showing through.
const continents = [
  '-17 15 -16 21 -10 29 -8 30 -6 35 2 36 9 37 12 33 18 30 21 32 30 31 33 29 36 22 39 17 44 11 51 12 48 6 42 -1 40 -5 39 -11 40 -14 38 -16 35 -18 35 -23 32 -26 31 -30 26 -34 20 -35 17 -32 15 -27 14 -22 12 -17 13 -11 13 -6 10 -3 9 1 9 4 6 4 2 6 -4 5 -8 4 -12 8 -16 12 -16 14',
  '-9 36 -9 43 -2 44 -5 48 1 51 5 52 9 55 8 57 11 58 13 54 19 55 24 58 29 60 23 61 24 65 18 64 19 60 14 56 10 59 6 58 5 61 9 64 14 67 17 69 25 71 32 70 36 68 42 66 37 64 33 65 39 62 46 67 50 67 56 68 60 70 66 68 70 71 76 72 82 71 90 76 103 77 119 74 132 71 146 66 154 62 165 59 163 54 159 52 156 57 147 60 140 51 136 44 129 40 127 36 126 39 120 39 119 35 122 31 118 25 112 22 108 21 109 16 106 10 104 13 100 13 102 4 99 7 97 14 93 21 89 22 85 20 81 16 80 10 78 8 75 15 72 20 69 22 68 24 62 25 59 25 56 27 51 28 48 30 49 27 51 25 54 24 57 25 60 22 56 17 51 15 44 12 42 16 40 20 35 28 34 32 36 36 30 36 29 38 26 40 27 42 33 42 38 40 41 42 39 44 36 45 34 44 30 46 28 43 24 41 23 39 24 36 21 37 20 40 16 43 13 45 12 44 16 40 17 38 15 38 12 41 8 44 5 43 3 43 1 41 -2 37',
  '-81 -4 -80 1 -78 4 -77 9 -72 12 -69 11 -63 11 -59 8 -54 5 -51 2 -49 1 -48 -1 -46 -1 -44 -3 -39 -3 -35 -6 -36 -10 -39 -14 -40 -19 -43 -23 -47 -24 -49 -27 -52 -32 -56 -35 -58 -35 -57 -39 -62 -41 -65 -43 -66 -46 -68 -50 -66 -54 -70 -55 -74 -51 -75 -46 -74 -41 -72 -35 -71 -29 -70 -22 -72 -17 -78 -11',
  '-110 70 -96 74 -83 74 -80 68 -91 65 -94 58 -84 55 -80 53 -77 58 -76 62 -70 60 -63 59 -60 53 -56 51 -62 49 -66 47 -63 45 -69 44 -70 42 -74 40 -76 37 -81 31 -80 25 -83 27 -83 30 -90 30 -95 27 -97 20 -92 18 -90 21 -87 21 -88 17 -83 15 -83 11 -78 9 -80 8 -84 9 -87 13 -92 15 -99 17 -109 22 -120 38 -128 59',
  '-54 60 -58 64 -56 69 -61 73 -68 77 -64 81 -53 83 -25 83 -16 80 -20 76 -22 71 -29 68 -39 65 -44 60',
  '-6 50 -4 52 -5 55 -7 57 -4 59 -2 58 -3 56 0 53 2 52 1 51',
  '-11 52 -10 55 -7 55 -6 53 -8 51', '-24 65 -22 67 -14 66 -15 64 -21 63',
  '44 -16 48 -14 50 -12 49 -18 46 -25 44 -25 43 -22', '79 9 81 9 82 7 81 6 79 7',
  '14 38 16 38 15 37 12 37', '8 41 10 41 10 39 9 39', '-81 23 -78 22 -75 20 -81 21'
].map(s => {
  const a = s.split(' ').map(Number)
  const out = []
  for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]])
  return out
})

function contains(coast, lon, lat) {
  let inside = false
  let [x0, y0] = coast[coast.length - 1]
  for (const [x1, y1] of coast) {
    if ((y0 > lat) !== (y1 > lat) &&
        lon < x0 + (x1 - x0) * (lat - y0) / (y1 - y0)) inside = !inside
    x0 = x1
    y0 = y1
  }
  return inside
}

// Fixed, approximately equal-area type cells on the globe. Rows get shorter
// toward the poles. Land repeats the byte from the three previous writes.
// The cell's identifier never changes as the camera sees it rotate away.
const cells = []
const byte = '01001001'
const sl = sin(.21), cl = cos(.21)
for (let row = 0; row < 30; row++) {
  const lat = 87 - row * 6
  const cq = cos(lat * rad), sq = sin(lat * rad)
  const count = Math.max(4, Math.round(94 * cq))
  for (let j = 0; j < count; j++) {
    const lon = (j + .5) * 360 / count - 180
    const land = continents.some(c => contains(c, lon, lat))
    const digit = byte[j % 8]
    const glyph = land ? digit : '.:~-:..~'[row % 8]
    cells.push({ lon: lon * rad, cq, sq, land, digit, glyph })
  }
}
function longitude(f) {
  return 8 + 25 * E(704, 761, f) + .13 * (f - 755) - 33 * (1 - E(689, 731, f))
}
function printSphere(g, f, reverse, fill) {
  const angle = longitude(f) * rad
  g.save()
  g.rotate(-.276)
  g.font = '700 23px "Consolas"'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const { lon, sq, cq, digit, glyph, land } of cells) {
    const st = sin(lon - angle), ct = cos(lon - angle)
    const z = sq * sl + cq * ct * cl
    if (reverse ? z > -.04 : z < .04) continue
    const x = cq * st, y = -sq * cl + cq * ct * sl
    // These vectors are the true local east and south tangents, projected
    // from 3D into the picture. Letters narrow naturally at the limb.
    g.save()
    g.transform(ct, -st * sl, sq * st, cq * cl + sq * ct * sl, 200 * x, 200 * y)
    if (reverse) {
      g.fillStyle = '#6d527b'
      g.fillText(digit, 0, 0)
    } else {
      if (fill < 1) {
        fade(g, 1 - fill, () => {
          g.fillStyle = land ? '#a8431a' : '#503075'
          g.fillText(digit, 0, 0)
        })
      }
      if (fill > 0) {
        g.globalAlpha *= fill
        g.fillStyle = land ? (digit === '1' ? '#fffcd1' : '#ffd58b') : '#b6a5ff'
        g.fillText(glyph, 0, 0)
      }
    }
    g.restore()
  }
  g.restore()
}
function geography(g, f) {
  const lon = longitude(f)
  function project(l, a) {
    const t = (l - lon) * rad, q = a * rad
    let x = cos(q) * sin(t), y = -sin(q) * cl + cos(q) * cos(t) * sl
    const z = sin(q) * sl + cos(q) * cos(t) * cl
    const r = z < 0 ? 200 / hypot(x, y) : 200
    return [x * r, y * r, z]
  }
  g.save()
  g.rotate(-.276)
  const dry = grad(g, -170, -166, 152, 195, '#806390', '#a2654d', '#b56f3a', '#c55530')
  for (const coast of continents) {
    const pts = coast.map(a => project(...a))
    if (!pts.some(a => a[2] > .025)) continue
    const border = pts.map(([x, y]) => [x, y])
    border.push(border[0])
    path(g, border, '#ffe3a7', 2.1)
    path(g, border, dry)
  }
  function grid(points, equator = false) {
    let ps = []
    for (const [x, y, z] of points) {
      if (z < 0) {
        if (ps.length > 1) path(g, ps, '#ffedd257', .97)
        ps = []
      } else ps.push([x, y])
    }
    if (ps.length > 1) path(g, ps, equator ? '#ffe8b8ba' : '#ffedd257', equator ? 1.6 : .97)
  }
  for (let i = -180; i < 180; i += 30) {
    grid(Array.from({ length: 61 }, (_, j) => project(i, -90 + j * 3)))
  }
  for (let i = -60; i <= 60; i += 30) {
    grid(Array.from({ length: 91 }, (_, j) => project(lon - 180 + j * 4, i)), i === 0)
  }
  g.restore()
}

function planet(g, f) {
  const [x, y, r] = orb(f)
  const fill = S(709, 719, f)
  const day = E(708, 731, f)
  if (r < 1) return
  g.save()
  g.translate(x, y)
  g.scale(r / 200, r / 200)
  const sea = g.createRadialGradient(101, 97, 0, 5, -2, 204)
  sea.addColorStop(0, '#ab6d92')
  sea.addColorStop(.32, '#604fa2')
  sea.addColorStop(.67, '#392875')
  sea.addColorStop(.95, '#211445')
  sea.addColorStop(1, '#62549f')
  fade(g, .27 * (1 - fill), () => printSphere(g, f, true, 0))
  fade(g, fill, () => dot(g, 0, 0, 200, 200, sea))
  g.save()
  g.beginPath()
  g.arc(0, 0, 199.8, 0, T)
  g.clip()
  fade(g, fill, () => geography(g, f))
  printSphere(g, f, false, fill)
  g.save()
  g.rotate(.72 - .44 * E(722, 818, f))
  const shade = g.createLinearGradient(-184, 0, 160, 0)
  shade.addColorStop(0, '#1f1245ab')
  shade.addColorStop(.65, '#1b104568')
  shade.addColorStop(1, '#382068cc')
  // The projected solar terminator expands from a crescent into daylight.
  const night = [[-210, -210], [-210, 210]]
  for (let j = 0; j <= 54; j++) {
    const a = j * PI / 54
    night.push([200 * sin(a) * (1 - 1.48 * day), 200 * cos(a)])
  }
  fade(g, fill, () => path(g, night, shade))
  glow(g, 156, 45, 162, 214, '#ffda8e', .44 * day)
  g.restore()
  g.restore()
  dot(g, 0, 0, 200, 200, grad(g, -128, -171, 186, 116, '#482662', '#ff9250', '#fffaac'), 3.7)
  dot(g, 0, 0, 205, 205, '#b87644', 1.2)
  dot(g, 0, 0, 209, 209, '#c18c67', 1.1)
  g.restore()
}

// Arcs are split on the plane of the globe. Their near halves occlude
// land and cloud. A short gleam traces the rim when each circle closes.
function arcs(g, f, front) {
  const u = carry(f), b = E(692, 716, f)
  if (b < .001) return
  const [x, y, r] = orb(f)
  const seed = max(r, 124 * b * (1 - u))
  const advance = E(698, 744, f)
  const tilt = .086 * sin((f - 715) * .031)
  const stroke = grad(g, x - seed, y - seed, x + seed, y + seed, '#67418c', '#e77439', '#fff1b4', '#b6532d')
  const reach = .90 - .15 * u
  for (let i = 0; i < 3; i++) {
    const phase = S(693 + 5 * i, 712 + 6 * i, f)
    const a = [.22, -.61, .89][i] + tilt - .47 * advance
    const R = seed * [1.54, 1.22, 1.19][i] * reach
    const h = R * [.226, .658, .92][i]
    const start = front ? 0 : PI, end = min(phase * T, start + PI)
    if (end <= start) continue
    const pos = t => [x + R * cos(t) * cos(a) - h * sin(t) * sin(a),
      y + R * cos(t) * sin(a) + h * sin(t) * cos(a)]
    fade(g, (i ? .69 : 1) * (1 - .61 * u), () => {
      dot(g, x, y, R, h, stroke, i ? 1.78 : 2.5, start, end, a)
      if (!i) {
        dot(g, x, y, R + 12, h + 4, '#cc8055cf', 1.5, start, end, a)
        dot(g, x, y, R - 4, h - 2, '#ffdfa39d', 1.2, start, end, a)
      }
      if (phase < 1 && end < start + PI) {
        const tip = pos(end)
        glow(g, ...tip, 15, 16, '#ff935b', .55)
        dot(g, ...tip, 2.4, 2.4, '#fff9da')
      }
    })
  }
}

// Build the entire unchanging image once. The iris touches only the
// temporary reveal surface; it can never punch into the source portrait.
const portrait = createCanvas(1920, 1080)
const print = portrait.getContext('2d')
print.setTransform(1.2, 0, 0, 1.2, 0, 0)
print.lineCap = 'round'
print.lineJoin = 'round'
printCharacter(print)
const plate = createCanvas(1920, 1080)
const c = plate.getContext('2d')
function expose(g, f) {
  if (f <= 650) return
  if (f >= 683) {
    g.drawImage(portrait, 0, 0, 1600, 900)
    return
  }
  c.setTransform(1.2, 0, 0, 1.2, 0, 0)
  c.clearRect(0, 0, 1600, 900)
  c.drawImage(portrait, 0, 0, 1600, 900)
  c.save()
  c.globalCompositeOperation = 'destination-in'
  const d = E(650, 683, f) * 1080
  const mask = c.createRadialGradient(pose.ax, pose.ay, 0, pose.ax, pose.ay, d)
  mask.addColorStop(0, '#fff')
  mask.addColorStop(.79, '#fff')
  mask.addColorStop(1, '#fff0')
  c.fillStyle = mask
  c.fillRect(0, 0, 1600, 900)
  c.restore()
  g.drawImage(plate, 0, 0, 1600, 900)
}

function divinity(g, f, e) {
  if (f < 640) return
  const p = pose
  const [x, y, r] = orb(f)
  const [sx, sy] = you(f, e)
  const u = carry(f)
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  firmament(g, f, p)
  expose(g, f)
  // The warm light leaves the stationary earring for the palm.
  const send = S(675, 696, f)
  const glowPath = t => [
    mix(p.ax, x, t), mix(p.ay, y, t) + 108 * (1 - t) ** 2 * sin(t * PI)
  ]
  fade(g, gate(674, 680, 694, 704, f), () => {
    for (let j = 0; j < 19; j++) {
      const a = max(0, send - j * .033)
      const b = max(0, send - (j + 1) * .033)
      if (a === b) break
      fade(g, 1 - j / 19, () => line(g, glowPath(a), glowPath(b), '#ff964f', 2.5))
    }
    star(g, ...glowPath(send), 15, true)
  })
  const first = gate(691, 704, 708, 730, f)
  glow(g, x, y, 329, 305, '#ffb95a', .57 * first)
  arcs(g, f, false)
  planet(g, f)
  arcs(g, f, true)
  const pulse = gate(692, 709, 724, 761, f)
  glow(g, x, y + r, 210, 46, '#ff932e', .77 * pulse)
  star(g, x, y + r, 22 * pulse, true)
  const q = .3 + .45 * gate(715, 741, 763, 791, f)
  dot(g, sx, sy, 29, 29, '#7353c661', 1.3)
  glow(g, sx, 558, 92, 14, '#8657ed', .45 * (1 - S(644, 682, f)))
  glow(g, sx, sy, 118, 76, '#896afc', q)
  star(g, sx, sy, 20 + 4 * cos(f * .049) + 6 * u, false)
  g.restore()
}

module.exports = divinity
module.exports.orb = orb
module.exports.you = you
// Return a copy for verifying the unmodified RGBA plate.
module.exports.portraitRGBA = () => Buffer.from(portrait.data())
