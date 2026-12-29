'use strict'
// Independent check of the cat layer. The plate, encoders and cache stay idle.
const { createCanvas } = require('@napi-rs/canvas')
const { strict: assert } = require('node:assert')
const { performance } = require('node:perf_hooks')
const { environment } = require('./memory.cjs')
const draw = require('./purr.cjs')
const c = createCanvas(1600, 900)
const g = c.getContext('2d')

function pixel(x, y) {
  return Array.from(g.getImageData(Math.round(x), Math.round(y), 1, 1).data)
}

function checkCore(f, x, y) {
  const [r, green, b, a] = pixel(x, y)
  assert(r > 240 && green > 225 && b > 180 && a > 225,
    `No ivory core at frame ${f}, ${x}, ${y}`)
}

const begin = performance.now()
let minX = 1600, maxX = 0, minY = 900, maxY = 0
let previousX = -1
for (let f = 425; f <= 690; f++) {
  g.clearRect(0, 0, 1600, 900)
  const { h, port } = environment(f)
  draw(g, f, { h, port })
  assert.equal(g.globalAlpha, 1)
  assert.equal(g.getTransform().isIdentity, true)
  c.data()
  if (f >= 582 && f <= 637) {
    const u = (f - 582) / 55
    const x = 318 + u * (port[0] - 318)
    const y = 590 + 34 * (1 - (1 - u) ** 4) + (port[1] - 624) * u ** 6
    assert(x > previousX, 'Pulse reversed')
    previousX = x
    checkCore(f, x, y)
  }
  if (f >= 641 && f <= 683) {
    const [r, green, b, a] = pixel(1000, 421)
    assert(r > 231 && green < 155 && b < 106 && a === 255, 'Earring displaced')
    const { data } = g.getImageData(950, 371, 100, 100)
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] < 214 || data[i + 1] > 155 || data[i + 2] > 108) continue
      const x = 950 + (i / 4) % 100
      const y = 371 + Math.floor(i / 400)
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
  }
}
assert(Math.abs((minX + maxX) / 2 - 1000) < 3 && Math.abs((minY + maxY) / 2 - 421) < 3)
console.log({
  frames: 266,
  frameMs: (performance.now() - begin) / 266,
  contact: [318, 590],
  target: environment(637).port,
  redExtent: [minX, minY, maxX, maxY]
})
