'use strict'
// Run with node checkpose.cjs. Verify the drawing and contact geometry before
// lighting, compositing and encoding. Frame numbers follow sequence.cjs.
require('./sequence.cjs') // Use the renderer's Node dependency paths.
const assert = require('node:assert/strict')
const {createCanvas} = require('@napi-rs/canvas')
const {get} = require('../ResonanceHand/poses.cjs')
const {view} = require('../Counterpoint/refusal.cjs')
const {lens} = require('../ParallaxHand/base.cjs')
const {camera, ring} = require('./over.cjs')
const body = require('./whole.cjs')

const ink = get('hover')[3]
const landmarks = {jewel: ink.jewel, tip: [26,168], wrist: [96,235], elbow: [130,328], shoulder: [183,268]}
const [first,last] = [475,840]
const [touch,release] = [658,705]
const outputScale = 1920 / 1600
const distance = ([x,y],[u,v]) => outputScale * Math.hypot(u-x,v-y)
let maxPosePx = 0, maxRimPx = 0, maxStarPx = 0

// Capture the source rectangle and transform actually sent to drawImage.
// This also catches a separate head or hand layered over the same pose ID.
const ctx = createCanvas(1,1).getContext('2d')
const calls = []
ctx.drawImage = (sheet,...rect) => calls.push({sheet,rect,m:ctx.getTransform()})
for (let f=first; f<=last; f++) {
  const p = camera(f,lens(f,...view(f)(1304,0)))
  const pose = p.figure
  calls.length = 0
  body.draw(ctx,pose,f)
  assert.equal(calls.length,1,'Expected one whole drawing at frame '+f)
  const {sheet,rect,m} = calls[0]
  assert.ok(sheet === ink.sheet && pose.c.ink === ink,'Unexpected drawing at frame '+f)
  assert.deepEqual(rect.slice(0,4),[ink.x0+4,ink.y0+3,ink.a-8,ink.b-7],'Unexpected crop at frame '+f)
  const [sx,sy,sw,sh,dx,dy,dw,dh] = rect
  assert.ok(Math.abs(m.a-m.d)+Math.abs(m.b+m.c)<1e-6 && dw/sw===dh/sh && dw>0,
    'Nonuniform transform at frame '+f)
  for (const [key,[u,v]] of Object.entries(landmarks)) {
    const x = dx+(ink.x0+u-sx)*dw/sw, y = dy+(ink.y0+v-sy)*dh/sh
    const projected = [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]
    const error = distance(projected,pose[key])
    assert.ok(error<0.01,key+' moved relative to the drawing at frame '+f)
    maxPosePx = Math.max(maxPosePx,error)
  }
  if (f<touch || f>release) continue
  const o = ring(f,p)
  function gap(angle) {
    const [x,y] = o.point(angle)
    const c = p.scale*Math.cos(p.roll), s = p.scale*Math.sin(p.roll)
    return distance(pose.tip,[p.a+c*x-s*y,p.b+s*x+c*y])
  }
  const rim = gap(o.contact), star = gap(o.angle)
  assert.ok(rim<0.5 && star<0.5,'Contact lost at frame '+f+' (rim '+rim+' px, star '+star+' px)')
  maxRimPx = Math.max(maxRimPx,rim)
  maxStarPx = Math.max(maxStarPx,star)
}
console.log(JSON.stringify({
  drawing:ink.id, frames:[first,last], posesChecked:last-first+1, maxPosePx,
  contact:[touch,release], contactFrames:release-touch+1, maxRimPx, maxStarPx
},null,2))
