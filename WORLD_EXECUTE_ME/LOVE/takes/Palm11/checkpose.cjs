'use strict'
// Run node checkpose.cjs before encoding. Frame indices follow sequence.cjs.
require('./sequence.cjs')
const assert = require('node:assert/strict')
const {createCanvas} = require('@napi-rs/canvas')
const {view} = require('../Counterpoint/refusal.cjs')
const {lens} = require('../ParallaxHand/base.cjs')
const {camera, ring} = require('./over.cjs')
const body = require('./whole.cjs')
const {ink} = body
const {sheet, id} = ink
const [first,last] = [402,791]
const [touch,release] = [658,705]
const outputScale = 1920 / 1600
const distance = ([x,y],[u,v]) => outputScale * Math.hypot(u-x,v-y)

// Keep a fixed copy of the original landmarks in uncropped PNG coordinates.
assert.equal(id,'left')
const keys = ['jewel','tip','wrist','elbow','shoulder']
const landmarks = keys.map(key => {
  const [u,v] = ink[key]
  assert.ok(u>=0 && u<sheet.width && v>=0 && v<sheet.height,key+' outside source image')
  return [key,u,v]
})
const [hx,hy] = ink.jewel
const [tx,ty] = ink.tip
let maxPosePx = 0, maxRimPx = 0, maxStarPx = 0
let lastScale=Infinity
const hold=body.pose(680)
const ctx = createCanvas(1,1).getContext('2d')
const calls = []
ctx.drawImage = (source,...rect) => calls.push({source,rect,m:ctx.getTransform()})
for (let f=first; f<=last; f++) {
  const p = camera(f,lens(f,...view(f)(1304,0)))
  const pose = p.figure
  if(f<=711)assert.equal(pose.A.a,-.034,'Unplanned roll')
  if(f>=431 && f<=711){
    assert.ok(pose.A.s<=lastScale+1e-8,'Camera reversed during pull-back')
    lastScale=pose.A.s
  }
  if(f>=680 && f<=711){
    for(const [key] of landmarks)assert.ok(distance(hold[key],pose[key])<.001)
  }
  calls.length = 0
  body.draw(ctx,pose,f)
  assert.equal(calls.length,1,'Expected one complete drawing at frame '+f)
  const {source,rect,m} = calls[0]
  assert.ok(source === sheet && pose.c.ink === ink,'Unexpected drawing at frame '+f)
  assert.deepEqual(rect,[-hx,-hy],'Unexpected crop or pivot at frame '+f)
  assert.ok(Math.abs(m.a-m.d)+Math.abs(m.b+m.c)<1e-6 && m.a*m.d-m.b*m.c>0,
    'Nonuniform, mirrored or degenerate transform at frame '+f)
  const project = (u,v) => {
    const x = u+rect[0], y = v+rect[1]
    return [m.a*x+m.c*y+m.e, m.b*x+m.d*y+m.f]
  }
  for (const [key,u,v] of landmarks) {
    const error = distance(project(u,v),pose[key])
    assert.ok(error<0.01,key+' moved relative to the drawing at frame '+f)
    maxPosePx = Math.max(maxPosePx,error)
  }
  if (f<touch || f>release) continue
  // Compare the orbit to the drawn tip, including canvas matrix rounding.
  const tip = project(tx,ty)
  assert.ok(tip[0]>=0 && tip[0]<1600 && tip[1]>=0 && tip[1]<900,
    'Contact outside the frame at '+f)
  const o = ring(f,p)
  function gap(angle) {
    const [x,y] = o.point(angle)
    const c = p.scale*Math.cos(p.roll), s = p.scale*Math.sin(p.roll)
    return distance(tip,[p.a+c*x-s*y,p.b+s*x+c*y])
  }
  const rim = gap(o.contact), star = gap(o.angle)
  assert.ok(rim<0.5 && star<0.5,'Contact lost at frame '+f+' (rim '+rim+' px, star '+star+' px)')
  maxRimPx = Math.max(maxRimPx,rim)
  maxStarPx = Math.max(maxStarPx,star)
}
console.log(JSON.stringify({
  drawing:id, frames:[first,last], posesChecked:last-first+1, maxPosePx,
  singlePull:[431,711], fixedPose:[680,711], fixedAngle:[402,711],
  contact:[touch,release], contactFrames:release-touch+1, maxRimPx, maxStarPx
},null,2))
