'use strict'
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
const {environment,paper,rig,witness}=require('./atlas.cjs')
const {clock}=require('../Refract/paint.cjs')
const shield=require('./shield.cjs')
const args=process.argv.slice(2)
const c=createCanvas(1920,1080),g=c.getContext('2d')
g.setTransform(1.2,0,0,1.2,0,0)
if(args[0]==='verify'){
 let t=0
 for(let f=203;f<=465;f++){
   const e=environment(f)
   g.clearRect(0,0,1600,900)
   const now=performance.now()
   shield(g,f,e)
   assert.equal(g.globalAlpha,1)
   assert.equal(g.lineCap,'butt')
   t+=performance.now()-now
   if(f<=366||f>=424){
     const {data}=g.getImageData(0,812,1920,268)
     for(let j=3;j<data.length;j+=4)if(data[j])throw Error('Contact region crossed before write '+f)
   }
   const {data}=g.getImageData(0,0,1920,12)
   for(let j=3;j<data.length;j+=4)if(data[j])throw Error('Top edge reached '+f)
   if(f>=284&&f<=390){
     const [x,y]=e.star.map(v=>Math.round(v*1.2))
     const a=g.getImageData(x-27,y-27,54,54).data
     for(let j=3;j<a.length;j+=4)if(a[j]>28)throw Error('Star core occluded at '+f)
   }
   if(f===415){
     const [x,y]=e.port.map(s=>Math.round(s*1.2))
     const contact=g.getImageData(x,y,1,1).data
     assert(contact[0]===255&&contact[1]>240&&contact[3]>250)
     console.log('Contact',x,y,[...contact])
   }
 }
 console.log('203-465 OK', (t/263).toFixed(2),'ms drawing per frame')
 process.exit(0)
}
const frames=args.length?args.map(Number):[213,223,230,241,251,256,263,269,274,283,292,313,320,327,333,340,349,355,362,373,381,393,404,415,423,430,437,450]
const cols=frames.length===1?1:frames.length<10?2:4,w=cols===1?1600:cols===2?784:480,h=w*9/16
const board=createCanvas(cols*w,h*Math.ceil(frames.length/cols)),q=board.getContext('2d')
for(const [i,f] of frames.entries()){
 const e=environment(f)
 clock(2658+f)
 paper(g,f,e)
 rig(g,f,e)
 shield(g,f,e)
 witness(g,f,e)
 const x=i%cols*w,y=Math.floor(i/cols)*h
 q.imageSmoothingQuality='high'
 q.drawImage(c,x,y,w,h)
 q.fillStyle='#39314f';q.font='bold 16px Consolas';q.fillText(String(f),x+5,y+20)
}
fs.writeFileSync(__dirname+'/shield-'+(args.length?'detail':'board')+'.jpg',board.toBuffer('image/jpeg',95))
