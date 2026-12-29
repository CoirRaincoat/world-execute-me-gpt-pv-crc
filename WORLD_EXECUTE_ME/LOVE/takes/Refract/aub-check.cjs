'use strict'
// Run independently with node aub-check.cjs. The scan reads the transparent
// fruit layer. The contact sheet adds the current sky and moving register.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
const draw=require('./aubergine.cjs')
const memory=require('./memory.cjs')
const sky=require('./sky.cjs')
const {clock}=require('./paint.cjs')
const cv=createCanvas(800,450),g=cv.getContext('2d')
g.scale(.5,.5)
for(let f=24;f<=247;f++){
  const e=memory.environment(f)
  g.clearRect(0,0,1600,900)
  draw(g,f,e)
  const d=cv.data()
  const pixel=([x,y])=>{
    const i=(Math.floor(y/2)*800+Math.floor(x/2))*4
    return Array.from(d.subarray(i,i+4))
  }
  if(f<=25||f===247)assert.equal(d.some(x=>x!==0),false)
  if(f===194){
    const [r,g,b,a]=pixel(e.port)
    assert(r>230&&g>216&&b>170&&a>230)
    console.log('arrival',f,e.port,[r,g,b,a])
  }
  if(f>58)assert(pixel(e.star)[3]<=80,'occluded star at '+f)
  if(f>=58&&f<=211)assert(!d.subarray(0,3200).some(x=>x>0),'cropped stem at '+f)
}
const frames=[44,56,73,82,111,127,141,154,163,175,185,194,204,218,231]
const grid=createCanvas(1680,1575),ct=grid.getContext('2d')
for(const [i,f] of frames.entries()){
  const e=memory.environment(f)
  clock(4449+f)
  sky.field(g,f,e)
  sky.observer(g,f,e)
  memory.scaffold(g,f,e)
  draw(g,f,e)
  memory.registration(g,f,e)
  ct.drawImage(cv,(i%3)*560,Math.floor(i/3)*315,560,315)
}
fs.writeFileSync(path.join(__dirname,'aub-scene.jpg'),grid.toBuffer('image/jpeg',95))
