'use strict'

// Once the liquid has left the foot, the emptied surface becomes the
// 01000000 it just wrote. The printed skin sheds loose type into the air.
const { createCanvas } = require('@napi-rs/canvas')
const { S, E, mix, fade, clamp, rand } = require('../Refract/paint.cjs')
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
  const along = ([x, y]) => (x - cx) * C + (y - cy) * R
  return { cx, cy, C, R, scale, section, stalk, along }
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
  const at = x => [m.cx + x * m.C, m.cy + x * m.R]
  const cut = q.createLinearGradient(...at(front - 32), ...at(front + 32))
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

// A broken contour sheds a few long-lived flakes among quicker fading
// interior type. Pick one history per glyph so render chunking is immaterial.
function fall(i,j,u,z,stalk,strong){
  const id = 62*i + 8*j + (stalk ? 5511 : 77)
  const seed = n => rand(id*193 + n)
  const hold = seed(0)
  const float = hold > (strong ? .79 : .926)
  const timing = 2.1*sin(11*u+2.8*z) + 1.3*cos(19*u-3.8*z)
  const release = max(194,198.4 + 4.2*u - 2*z + timing + 6.4*(seed(1)-.5))
  const duration = min(232-release, float ? 21+8*seed(4) :
    strong ? 10+7*seed(4) : 6+6*seed(4))
  const drift = (seed(2)-.5)*16 - 6.4*u + sin(12*u)*2.5 - (float ? 3.2 : 0)
  const lift = (float ? -4 : -2) + 3.4*z + 7*seed(3)
  return {release,duration,float,drift,lift,
    gravity:1.07+.97*seed(5),swirl:(seed(6)-.5)*.31,
    phase:PI*2*seed(7),catchLight:seed(8)>.67}
}
const flakes = cells.map(({i,u,rows}) => Array.from({length:rows},(_,j) =>
  fall(i,j,u,2*((j+.5)/rows)-1,false,j===0||j===rows-1||j===(rows-1)/2)))
const tips = Array.from({length:6},(_,i) => fall(i,0,1,0,true,true))

function print(g, f, m, front) {
  const alpha = g.globalAlpha
  g.save()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = 3.4
  g.lineJoin = 'round'
  g.strokeStyle = '#fff6e6c9'
  g.font = 'bold 23px "Consolas", monospace'
  function glyph(p, angle, z, i, j, count, u, stalk) {
    const depth = m.along(p) - front
    let a = S(-28, 25, depth)
    if (a < .001) return
    const rim = j === 0 || j === count - 1
    const row = j - Math.floor(count / 2)
    const word = row === 0
    const mark = stalk ? '(:01:)'[i] : word ? bytes[i % 10] :
      rim ? (i % 3 === 0 ? (j === 0 ? '(' : ')') : '0') :
      rings[(i * 2 + j * 5) % rings.length]
    const flake = stalk ? tips[i] : flakes[i][j]
    const age = max(0, f - flake.release)
    const t = clamp(age / flake.duration)
    if (t >= 1) return
    // The surface coasts to the right after the impact. Released marks
    // initially share that motion, then slip, flutter and fall independently.
    const slip = S(0,4,age)
    const wind = sin(age*.26+flake.phase) - sin(flake.phase)
    const px = p[0] + age * flake.drift * slip + 14*wind*slip
    const py = p[1] + age*(flake.lift*slip + .5*flake.gravity*age)
    const liftOff = flake.float ? .47 : (word||rim||stalk) ? .25 : .03
    a *= (1-S(liftOff,1,t)) * (1-S(509,583,py))
    if (!(word || rim || stalk)) a *= mark === '.' ? .67 : .94
    if (a < .005) return
    const shade = ink[Math.round((z + 1) * 2)]
    const hot = depth < 40 && (word || rim)
    const scale = (1 + (flake.float ? .38 : .12)*sin(PI*t)*slip - .09*t)
      * (word || stalk ? 1.02 : 1 - .14 * abs(z))
    g.save()
    g.globalAlpha = alpha * a
    g.translate(px, py)
    g.rotate(angle + (age*flake.swirl + .37*wind)*slip)
    g.scale(scale*(1-.28*slip*abs(sin(.29*age+flake.phase))), scale)
    g.fillStyle = hot ? '#d66a2e' : word || stalk ? '#331959' : shade
    g.strokeText(mark, 0, 0)
    g.fillText(mark, 0, 0)
    if (age > 0 && flake.catchLight) {
      g.globalAlpha *= S(.12,.53,t)
      g.fillStyle='#d66a2e'
      g.fillText(mark,0,0)
    }
    g.restore()
  }
  for (const { i, u, rows } of cells) {
    const p = m.section(u), q = m.section(u + .001)
    for (const [j,z] of rowsToPrint[i]) {
      const a = p(z), b = q(z)
      const angle = atan2(b[1] - a[1], b[0] - a[0])
      glyph(a, angle, z, i, j, rows, u, false)
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = m.stalk(i / 5), b = m.stalk(i / 5 + .001)
    glyph(a, atan2(b[1] - a[1], b[0] - a[0]), 0, i, 0, 1, 1, true)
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
    const front = mix(339, -348, clamp((f - 171) / 19))
    solid(g, f, e, m, front)
    const turn = f < 199 ? f : 199 + 3.4 * (1 - Math.exp(-(f - 199) / 3.4))
    print(g, f, surface(turn, e.h), front)
  }))
}
