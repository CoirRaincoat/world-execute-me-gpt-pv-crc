'use strict'
const fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const shield=require('./shield.cjs')
const {clock}=require('./paint.cjs')
const {field,observer,satellite}=require('./sky.cjs')
const {environment,scaffold,registration}=require('./memory.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')

if(process.argv[2]==='--verify'){
 const g=createCanvas(1600,900).getContext('2d')
 for(let f=210;f<=462;f++){
  const e=environment(f)
  g.clearRect(0,0,1600,900)
  shield(g,f,e)
  assert.equal(g.globalAlpha,1)
  assert.equal(g.lineCap,'butt')
  if(f<369||f>=424){
   const {data}=g.getImageData(0,680,1600,220)
   for(let j=3;j<data.length;j+=4)if(data[j])throw Error('Register covered at '+f)
  }
  if(f===415){
   const [x,y]=e.port.map(Math.round)
   const p=g.getImageData(x,y,1,1).data
   assert(p[0]===255&&p[1]>239&&p[3]===255)
   console.log('Contact',f,x,y,Array.from(p))
  }
  if(f>=443&&f<=461){
   const {data}=g.getImageData(0,357,1600,1)
   for(let x=0;x<1600;x++)assert.equal(data[x*4+3]>239,x>=195&&x<665)
  }
 }
 console.log('Verified frames 210–462')
 process.exit(0)
}
if(process.argv[2]==='--stage'){
 const frame=require('./stage.cjs')
 const c=createCanvas(2000,1405),g=c.getContext('2d')
 const picks=[210,222,230,237,245,277,321,348,375,395,405,414,415,420,431,439,443,453,461,462]
 picks.forEach((f,i)=>{
  const x=i%4*500,y=Math.floor(i/4)*281
  g.drawImage(frame(f),x,y,500,281)
  g.font='16px Consolas';g.fillStyle='white';g.fillText(f,x+10,y+20)
 })
 fs.writeFileSync(path.join(__dirname,'shield-stage.jpg'),c.toBuffer('image/jpeg',93))
 process.exit(0)
}
const frames=process.argv.slice(2).length?process.argv.slice(2).map(Number):[211,221,236,249,262,278,294,307,320,334,341,352,359,373,384,398,408,415,433,443]
const n=frames.length<=4?1:frames.length<=12?3:4,w=n===1?1600:520,h=w*9/16
const film=createCanvas(n*w,Math.round(h*Math.ceil(frames.length/n))),p=film.getContext('2d')
const img=createCanvas(1600,900),g=img.getContext('2d')
let time=0
for(let i=0;i<frames.length;i++){
 const f=frames[i]
 const e=environment(f)
 clock(2658+f)
 g.lineCap='round';g.lineJoin='round'
 field(g,f,e)
 scaffold(g,f,e)
 const a=performance.now()
 shield(g,f,e)
 time+=performance.now()-a
 satellite(g,f,e);observer(g,f,e);registration(g,f,e)
 g.fillStyle='#ffffff';g.font='25px Consolas';g.fillText(f,15,35)
 p.drawImage(img,(i%n)*w,Math.floor(i/n)*h,w,h)
}
console.log(frames.length,(time/frames.length).toFixed(2),'ms/frame')
fs.writeFileSync(path.join(__dirname,'shield-'+(frames.length===1?frames[0]:'check')+'.jpg'),film.toBuffer('image/jpeg',94))

