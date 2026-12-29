'use strict'
// node motion.cjs  —  compare camera tracks, without rendering either take.
const before = require('../Weave/follow.cjs')
const after = require('./follow.cjs')
const deg = 180 / Math.PI
const pixelScale = 1920 / 1600 // stage.cjs draws a 1600 x 900 composition
const minimumSwing = { D: 10, yawDeg: 0.25, pitchDeg: 0.25, rollDeg: 0.25, xPx: 2, yPx: 2 }
const round = n => Number(n.toFixed(3))

// draw.cjs rig() rotates by Rz(roll) Rx(pitch) Ry(-yaw), then projects.
function rotation(yaw, pitch, roll) {
  const [c, a, e] = [yaw, pitch, roll].map(Math.cos)
  const [d, b, h] = [yaw, pitch, roll].map(Math.sin)
  return [
    e*c+h*b*d, -h*a, -e*d+h*b*c,
    h*c-e*b*d,  e*a, -h*d-e*b*c,
    a*d,        b,    a*c
  ]
}

function angleDeg(prev, next) {
  // ||R1 - R2||_F = sqrt(8) sin(theta / 2) for the relative rotation.
  const squared = next.reduce((s, v, i) => s + (v - prev[i]) ** 2, 0)
  return 2 * deg * Math.asin(Math.min(1, Math.sqrt(squared / 8)))
}

function sample(camera, f) {
  const { D, yaw, pitch, roll, focus: [x, y] } = camera(f)
  if (![D, yaw, pitch, roll, x, y].every(Number.isFinite)) {
    throw new Error('Invalid camera sample at frame ' + f)
  }
  return {
    D, yawDeg: yaw * deg, pitchDeg: pitch * deg, rollDeg: roll * deg,
    xPx: x * pixelScale, yPx: y * pixelScale, R: rotation(yaw, pitch, roll)
  }
}

// A reversal requires a swing from the last extremum. Flat frames do not
// reset the direction. The first swing establishes it without counting.
function reversals(values, threshold) {
  let low = values[0], high = low, direction = 0, count = 0
  for (const v of values) {
    low = Math.min(low, v)
    high = Math.max(high, v)
    if (direction <= 0 && v - low >= threshold) {
      if (direction < 0) count++
      high = v
      direction = 1
    } else if (direction >= 0 && high - v >= threshold) {
      if (direction > 0) count++
      low = v
      direction = -1
    }
  }
  return count
}

function measure(camera, first, last) {
  const points = Array.from({ length: last - first + 1 }, (_, i) => sample(camera, first + i))
  let rotationDeg = 0, focusPathPx = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i]
    rotationDeg += angleDeg(a.R, b.R)
    focusPathPx += Math.hypot(b.xPx - a.xPx, b.yPx - a.yPx)
  }
  const travel = {}, rawReversals = {}, filteredReversals = {}
  for (const [key, threshold] of Object.entries(minimumSwing)) {
    const values = points.map(p => p[key])
    if (key !== 'xPx' && key !== 'yPx') {
      travel[key] = round(values.slice(1).reduce((sum, v, i) => sum + Math.abs(v - values[i]), 0))
    }
    rawReversals[key] = reversals(values, 1e-9)
    filteredReversals[key] = reversals(values, threshold)
  }
  return { rotationDeg: round(rotationDeg), focusPathPx: round(focusPathPx), travel,
           rawReversals, filteredReversals }
}

const windows = [[904, 1000], [904,1052], [1000, 1099], [1035,1099]].map(([first, last]) => ({
  framesInclusive: [first, last], elapsedSeconds: round((last - first) / 60),
  Weave: last<=1097?measure(before, first, last):null, Parallax: measure(after, first, last)
}))
console.log(JSON.stringify({ fps: 60, screenPx: [1920, 1080], minimumSwing, windows }, null, 2))
