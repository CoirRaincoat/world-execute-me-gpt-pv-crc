'use strict'

const { S, clamp, fade, glow, dot, path, seq } = require('../Refract/paint.cjs')

// The low bit answers the whisker. Follow the rim back over the paw,
// then turn up into the bottom facet of the pendant.
module.exports = function (g, f, e) {
  if (f < 640 || f >= 656) return
  const [px, py] = e.port
  const at = t => {
    const v = 1 - t
    return [
      v ** 3 * px + 3 * v * v * t * (px - 28) + 3 * v * t * t * 1006 + t ** 3 * 1000,
      v ** 3 * py + 3 * v * v * t * (py - 135) + 3 * v * t * t * 619 + t ** 3 * 421
    ]
  }
  // A short, moving tail clears its own source. Contract it to the jewel
  // before handing the warm light to the stationary portrait.
  const u = clamp((f - 640) / 14)
  const t = .56 * u + .44 * S(0, 1, u)
  const length = Math.min(.29, t) * (1 - S(650, 655, f))
  const [x, y] = at(t)
  const arrival = S(650, 654, f)
  fade(g, S(639, 642, f) * (1 - S(654, 656, f)), () => {
    g.lineJoin = 'round'
    g.lineCap = 'round'
    if (length > .001) {
      const curve = seq(21, i => at(t - length * (1 - i / 20)))
      const trail = (color, width) => {
        const paint = g.createLinearGradient(...curve[0], x, y)
        paint.addColorStop(0, color + '00')
        paint.addColorStop(.55, color + '8c')
        paint.addColorStop(1, color)
        path(g, curve, paint, width)
      }
      trail('#ff6525', 4.2)
      trail('#fff5c9', 1.8)
    }
    glow(g, x, y, 60 + 27 * arrival, 53 + 24 * arrival, '#ff5723', .64)
    glow(g, x, y, 25, 23, '#ff8232', .95)
    glow(g, x, y, 13, 13, '#ffc781', 1)
    dot(g, x, y, 4.6, 4.6, '#fffceb')
  })
}
