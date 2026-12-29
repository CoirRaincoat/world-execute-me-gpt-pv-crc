'use strict'
const H=require('../../type.cjs'),M=require('../../math.cjs'),cues=require('../../cues.json').filter(c=>c.id.startsWith('m'))
const {createCanvas}=require('@napi-rs/canvas')
const board=createCanvas(640,360),g=board.getContext('2d')
const fs=require('node:fs')
const out=[]
for(const c of cues){
  let xMin=640,yMin=360,xMax=0,yMax=0,low=0,frames=0
  const checks=[]
  for(let f=c.start;f<c.end;f++){
    g.resetTransform();g.clearRect(0,0,640,360);g.save();g.scale(1/3,1/3)
    M(g,f,c,H);g.restore()
    const pixels=board.data()
    let n=0,x0=640,y0=360,x1=0,y1=0
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]<110||pixels[i]+pixels[i+2]<150)continue
      const x=(i>>2)%640,y=Math.floor(i/2560)
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);n++
    }
    if(!n)low++
    if(x0<7||y0<7||x1>632||y1>352)checks.push([f,x0,y0,x1,y1])
    xMin=Math.min(xMin,x0);xMax=Math.max(xMax,x1);yMin=Math.min(yMin,y0);yMax=Math.max(yMax,y1);frames++
  }
  out.push({id:c.id,frames,xMin,yMin,xMax,yMax,low,checks})
}
console.log(JSON.stringify(out,null,1))
fs.writeFileSync('check/math/audit.json',JSON.stringify(out,null,2))
