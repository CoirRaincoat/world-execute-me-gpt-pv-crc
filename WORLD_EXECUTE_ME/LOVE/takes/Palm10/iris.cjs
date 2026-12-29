'use strict'
// The two views share the same jewel and the same camera. Let the portrait
// bleed ahead of the metal aperture so its edge never splits the heart.
const {createCanvas}=require('@napi-rs/canvas')
const {S,E,gate,fade,line}=require('../Refract/paint.cjs')
const before=require('../Counterpoint/refusal.cjs')
const portrait=require('../Counterpoint/ref-crown.cjs')
const face=createCanvas(1920,1080),q=face.getContext('2d')
module.exports=function iris(g,f){
 const [x,y,k]=before.view(f)(1304,0)
 if(f>=449)return portrait(g,f,x,y,k)
 before(g,f)
 const p=E(402,461,f)
 if(p<=0)return
 const r=1280*p
 q.resetTransform();q.clearRect(0,0,1920,1080)
 q.save();q.scale(1.2,1.2);q.lineJoin=q.lineCap='round'
 portrait(q,f,x,y,k)
 const mask=q.createRadialGradient(x,y,r*.72,x,y,r*1.26+28)
 mask.addColorStop(0,'#ffffffff');mask.addColorStop(.48,'#ffffff92');mask.addColorStop(1,'#ffffff00')
 q.globalCompositeOperation='destination-in'
 q.fillStyle=mask;q.fillRect(-1,-1,1602,902)
 q.restore()
 fade(g,S(402,413,f),()=>g.drawImage(face,0,0,1600,900))
 // Short remnants of the old eight facets carry the gold engraving out of frame.
 fade(g,.7*gate(416,425,433,447,f),()=>{
   const angle=-.44+.93*E(405,466,f)
   const ray=(i,a)=>[x+a*Math.cos(angle+i*Math.PI/4),y+a*Math.sin(angle+i*Math.PI/4)]
   for(let i=0;i<8;i++){
     const a=ray(i,r),b=ray(i+1,r)
     const at=(t,z)=>[x+z*(a[0]-x+t*(b[0]-a[0])),y+z*(a[1]-y+t*(b[1]-a[1]))]
     line(g,a,b,'#ffc283c2',1.6)
     line(g,at(.1,1.042),at(.9,1.042),'#d0a8ffb2',1.1)
     for(let j=2;j<=18;j++)line(g,at(j/20,1.011),at(j/20,j%5?1.019:1.035),'#ffe7bc',1.23)
   }
 })
}
