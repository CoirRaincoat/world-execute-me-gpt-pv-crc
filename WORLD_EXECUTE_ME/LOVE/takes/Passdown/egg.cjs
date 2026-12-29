'use strict'

// A curved front travels from the calyx to the foot. Only the strip it
// has just passed carries the printed 01000000, never the whole fruit.
const { createCanvas } = require('@napi-rs/canvas')
const { S, E, fade, clamp, rand } = require('../Refract/paint.cjs')
const { to } = require('../Genesis/atlas.cjs')
const aubergine = require('../Genesis/aubergine.cjs')
const { sin, cos, PI, hypot, min, max, abs, sqrt, atan2 } = Math

// The last pose of Genesis/aubergine. Use the same perspective tangents
// for the rows of type as for the outline, including the bent stalk.
function surface(f, h) {
  const recoil = S(155, 200, f)
  const fly = clamp((f - 190) / 57) ** 2.35
  const cx = 942 + 107 * recoil + 1000 * fly
  const cy = h - 193 - 29 * recoil - 425 * fly
  const yaw = .37 - .15 * recoil + .68 * fly
  const roll = -.44 - .085 * recoil - .27 * fly
  const scale = 1.095 - .19 * recoil + .54 * fly
  const c = cos(yaw), s = sin(yaw), C = cos(roll), R = sin(roll)
  function project(t, n, z) {
    const k = scale * 1350 / (1350 + s * t - c * z)
    const x = t * c + s * z
    return [cx + k * (C * x - R * n), cy + k * (R * x + C * n)]
  }
  function section(u) {
    const t = 590 * (u - .5)
    const q = 2 * sqrt(u * (1 - u))
    const w = 193 - 206 * u + 127 * u ** 3
    const n = 82 * sin(PI * u), r = w * q
    const d = (1350 * s + t) / 590
    const a = 1350 * c, b = 82 * PI * cos(PI * u) * d - n
    const v = ((2 - 4 * u) * w / q + q * (-206 + 381 * u * u)) * d - r
    const mid = atan2(b, a), edge = Math.acos(min(1, max(-1, -v / hypot(a, b))))
    return z => {
      const theta = mid + edge * (2 / PI) * Math.asin(z)
      return project(t, n + r * sin(theta), r * cos(theta))
    }
  }
  function stalk(u) {
    return project(272 + 90 * u, 20 - 76 * u + 20 * sin(PI * u), 8 + 18 * u)
  }
  // Put the compass centre inside the continuation of the fruit's axis.
  // Both the shell matte and local glyph clocks use this exact circle.
  const ox = cx - 673 * C - 46 * R, oy = cy - 673 * R + 46 * C
  const radius = ([x, y]) => hypot(x-ox,y-oy)
  return { ox, oy, section, stalk, radius }
}

// Remove the solid print behind the moving front. The register stream
// lies on the other side of the cut, so its original impact stays intact.
let buffer
function solid(g, f, e, m, front) {
  if (f >= 217) return
  if (!buffer) buffer = createCanvas(g.canvas.width, g.canvas.height)
  const q = buffer.getContext('2d')
  q.resetTransform()
  q.clearRect(0, 0, buffer.width, buffer.height)
  q.save()
  const { a, b, c, d, e: tx, f: ty } = g.getTransform()
  q.setTransform(a, b, c, d, tx, ty)
  aubergine(q, f, e)
  q.globalCompositeOperation = 'destination-out'
  const cut = q.createRadialGradient(m.ox,m.oy,front-27,m.ox,m.oy,front+27)
  cut.addColorStop(0, '#0000')
  cut.addColorStop(1, '#000')
  q.fillStyle = cut
  q.fillRect(-400, -400, 2400, 1800)
  q.restore()
  g.save()
  g.resetTransform()
  g.drawImage(buffer, 0, 0)
  g.restore()
}

const ink = ['#4e3092', '#8761c5', '#643cac', '#472775', '#341e60']
const bytes = '(01000000)'
const rings = '0:1.0(10)'
const count = 37
// Keep the glyph identities and row count locked to the fruit across frames.
const cells = []
const rest = surface(189, 501)
for (let i = 0; i < count; i++) {
  const u = (i + .5) / count
  const p = rest.section(u)
  const a = p(-1), b = p(1)
  const rows = 1 + 2 * max(1, Math.round((hypot(a[0] - b[0], a[1] - b[1]) - 14) / 39))
  cells.push({ i, u, rows })
}

// At the calyx the projection folds several columns over one another.
// Keep the byte and rim first, then fit only the visible stipple in between.
const occupied = [], rowsToPrint = cells.map(() => [])
for (let pass = 0; pass < 3; pass++) {
  for (const { i, u, rows } of cells) {
    const section = rest.section(u)
    for (let j = 0; j < rows; j++) {
      const priority = j === (rows - 1) / 2 ? 0 : j === 0 || j === rows - 1 ? 1 : 2
      if (priority !== pass) continue
      const z = 2 * ((j + .5) / rows) - 1
      const [x, y] = section(z)
      if (occupied.some(([a,b]) => (x-a) ** 2 + (y-b) ** 2 < 13.6 ** 2)) continue
      occupied.push([x, y])
      rowsToPrint[i].push([j,z])
    }
  }
}

// Equal travel along the surface corresponds to equal time on the page.
// Fade before the next third of the shell can turn to type.
const speed = 19.6

function print(g, m, front) {
  const alpha = g.globalAlpha
  g.save()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = 3.4
  g.lineJoin = 'round'
  g.strokeStyle = '#fff6e6c9'
  g.font = 'bold 23px "Consolas", monospace'
  function glyph(p, angle, z, i, j, count, stalk) {
    const depth = m.radius(p) - front
    const age = depth / speed
    let a = S(-1.14, 1.13, age)
    if (a < .001) return
    const rim = j === 0 || j === count - 1
    const row = j - Math.floor(count / 2)
    const word = row === 0
    const mark = stalk ? '(:01:)'[i] : word ? bytes[i % 10] :
      rim ? (i % 3 === 0 ? (j === 0 ? '(' : ')') : '0') :
      rings[(i * 2 + j * 5) % rings.length]
    const seed = i * 37 + j + (stalk ? 1993 : 0)
    const mist = rand(seed + 481)
    const life = 8.9 + 2.2*mist + (word || rim || stalk ? .9 : 0)
    a *= 1 - S(3.6 + 1.3*mist,life,age)
    if(a < .005) return
    // The last few marks lift slightly off their own row before fading.
    const slip = max(0, age - 3.1 - 1.3*rand(seed+76))
    const wind = (rand(seed+532)-.5)*2
    const px = p[0] + slip * (1.8*wind + .55*z)
    const py = p[1] + slip * (.39*slip + 1.6*mist - .55)
    if (!(word || rim || stalk)) a *= mark === '.' ? .67 : .94
    if (a < .005) return
    const shade = ink[Math.round((z + 1) * 2)]
    const hot = depth < 40 && (word || rim)
    const scale = (1 - .16*S(3,life,age))
      * (word || stalk ? 1.02 : 1 - .14 * abs(z))
    g.save()
    g.globalAlpha = alpha * a
    g.translate(px, py)
    g.rotate(angle + .046*slip*wind)
    g.scale(scale,scale)
    g.fillStyle = hot ? '#d66a2e' : word || stalk ? '#331959' : shade
    g.strokeText(mark, 0, 0)
    g.fillText(mark, 0, 0)
    g.restore()
  }
  for (const { i, u, rows } of cells) {
    const p = m.section(u), q = m.section(u + .001)
    for (const [j,z] of rowsToPrint[i]) {
      const a = p(z), b = q(z)
      const angle = atan2(b[1] - a[1], b[0] - a[0])
      glyph(a, angle, z, i, j, rows, false)
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = m.stalk(i / 5), b = m.stalk(i / 5 + .001)
    glyph(a, atan2(b[1] - a[1], b[0] - a[0]), 0, i, 0, 1, true)
  }
  g.restore()
}

module.exports = function (g, f, e) {
  if (f < 61 || f >= 232) return
  const bud = 1 - E(70, 97, f)
  const local = f - 38 * (1 - E(61, 133, f)) + 8 * bud
  const zoom = .16 + .84 * E(61, 100, f) + .105 * bud
  fade(g, S(61, 72, f), () => to(g, 783, 435, zoom, 0, () => {
    g.translate(-783, -435)
    if (f < 172) return aubergine(g, local, e)
    const m = surface(f, e.h)
    const front = 1023 - speed*(f-171)
    // Stop trimming at the stream, but keep the local clocks running.
    solid(g, f, e, m, max(225,front))
    const turn = f < 199 ? f : 199 + 3.4 * (1 - Math.exp(-(f - 199) / 3.4))
    print(g, surface(turn, e.h), front)
  }))
}
