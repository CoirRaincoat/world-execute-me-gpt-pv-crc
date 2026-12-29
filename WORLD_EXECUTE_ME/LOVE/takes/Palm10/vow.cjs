'use strict'
// Three independent planes bend to the hand. For the duration of the
// attempted write their only motion is the camera and the shared hoop.
const {PI, T, E, S, mix, fade, dot, path, grad, glow, seq} = require('../Refract/paint.cjs')
const {sin, cos, hypot, atan2, acos} = Math
// Radius, roll, inclination, resting longitude, approach, release, disk radius.
const moons = [
  [322, -.79, .63, -.38, .79, -1.17, 8.5],
  [394,  .77, .88, 2.52, -1.09, 1.06, 11],
  // Keep the outer moon clear of the near-side thumb after release.
  [526, -.48, 1.39, 1.46, .86, -.29, 15]
]

function moon(g, x, y, r, sun, light) {
  g.save()
  g.translate(x, y)
  g.rotate(atan2(sun[1] - y, sun[0] - x))
  // Shadow stays opposite the fingertip, including on the way out.
  glow(g, .68*r, 0, r*3, r*3, '#ff9b38', light*.48)
  dot(g, 0, 0, r, r, grad(g, -r, 0, r, 0, '#241242', '#522e68', '#a16b8e', '#f9c48a'))
  g.beginPath()
  g.arc(0, 0, r, -PI/2, PI/2)
  g.bezierCurveTo(-r*.84*light, r*.91, -r*.84*light, -r*.91, 0, -r)
  g.fillStyle = grad(g, -r*.43, 0, r, 0, '#c86945', '#ffbb54', '#fffbd5')
  g.fill()
  dot(g, 0, 0, r, r, '#613052', .91)
  dot(g, 0, 0, r-.72, r-.72, '#fff2bc', 1.28, -1.28, 1.28)
  g.restore()
}

module.exports = function(g, f, P, loop) {
  if (f <= 579 || f >= 754) return
  const u = loop.point(0), v = loop.point(PI/2)
  const base = atan2(u[1], u[0])
  const tilt = acos(Math.min(1, hypot(...v)/hypot(...u)))
  const sun = loop.point(loop.contact ?? PI/4)
  g.save()
  g.translate(P.a, P.b)
  g.rotate(P.roll)
  g.scale(P.scale, P.scale)
  const spheres = []
  moons.forEach(([radius, roll, pitch, resting, approach, release, size], i) => {
    const visible = S(579+i*6, 603+i*6, f) * (1-S(728+i*3, 748+i*3, f))
    const free = 1-E(599+i*7, 646+i*6, f)
    const loose = E(705+i*4, 758+i*5, f)
    const angle = base + roll*(free - 1.26*loose)
    const slope = mix(tilt, pitch, free) + (i===1 ? -.66 : .37)*loose
    const longitude = resting + approach*free + release*loose
    const r = radius*(1+.46*loose)
    const point = t => {
      const x = r*cos(t), y = r*sin(t)*cos(slope)
      return [x*cos(angle)-y*sin(angle), x*sin(angle)+y*cos(angle)]
    }
    const light = S(648+6*i, 661+6*i, f)*(1-S(702+i*4, 717+i*4, f))
    fade(g, visible, () => {
      // Let the back arc fall away under the code. A grazing reflection
      // travels with the moon and comes to rest with it.
      const far = grad(g,-r,0,r,0,'#d0aedea6','#fbb16b6c','#ffd19518','#ffde8948','#ac5d27b0')
      path(g, seq(113, j => point(PI+PI*j/112)), far, 1.04)
      const near = grad(g,-r,0,r,0,'#c0a5ffae','#f5b1a3af','#ffd18de0','#f5905c8c')
      path(g, seq(113, j => point(PI*j/112)), near, 1.56)
      const arc = seq(39, j => point(longitude-.37+.74*j/38))
      const glint = grad(g,...arc[0],...arc.at(-1),'#cc722700','#fff1ad','#d8681800')
      path(g, arc, glint, 1.9+light*1.3)
    })
    const depth = sin(longitude)*sin(slope)
    spheres.push({depth, draw: () => fade(g, visible, () =>
      moon(g, ...point(longitude), size*1.31*(1+.22*depth), sun, light))})
  })
  spheres.sort((a,b) => a.depth-b.depth).forEach(m => m.draw())
  g.restore()
}
