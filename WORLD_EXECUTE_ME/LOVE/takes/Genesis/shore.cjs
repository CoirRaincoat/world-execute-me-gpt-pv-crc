'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {PI,T,A,W,L,R,S,E,gate,fade,dot,glow,star,mix}=require('../Refract/paint.cjs')
const asleep=require('./purr.cjs')
const surface=createCanvas(1920,1080),q=surface.getContext('2d')
// The second key sends a pulse back through the foot of the instrument.
module.exports=function shore(g,f,e){
 if(f>=475)return asleep(g,f,e)
 const dt=f-415,t=S(415,449,f)
 const x=mix(e.ports[4][0],787,t),y=mix(e.ports[4][1],595,t)
 const heat=gate(416,425,435,457,f)
 fade(g,heat,()=>{
   for(let j=0;j<4;j++){
    const r=Math.max(0,dt-3*j)*18
    dot(g,x,y,r,.23*r,j?'#c87c4989':'#ebb071',j?1.6:2.45,PI,2*PI)
   }
   glow(g,x,y-3.9*dt,233,37,R,.44)
   glow(g,x,y-3.9*dt,86,8,A,.74)
 })
 if(f<430)return
 q.setTransform(1.2,0,0,1.2,0,0)
 q.clearRect(0,0,1600,900)
 asleep(q,f,e)
 const x0=640,y0=612
 const r=75+1232*(.33*S(430,453,f)+.67*E(433,475,f))
 const radius=r+128,k=r/radius
 const wash=q.createRadialGradient(x0,y0,0,x0,y0,radius)
 const caustic=q.createRadialGradient(x0,y0,0,x0,y0,radius)
 wash.addColorStop(0,'#fff')
 wash.addColorStop(Math.max(0,k-.205),'#fff')
 wash.addColorStop(k,'#ffffffa0')
 wash.addColorStop(1,'#fff0')
 caustic.addColorStop(0,'#ff886300')
 caustic.addColorStop(Math.max(.001,k-.23),'#ffcfaf00')
 caustic.addColorStop(k-.065,'#ff976593')
 caustic.addColorStop(k,'#ffedcfec')
 caustic.addColorStop(k+.03,'#ffbe9852')
 caustic.addColorStop(1,'#ffd9bd00')
 q.save()
 q.globalCompositeOperation='source-atop'
 q.fillStyle=caustic;q.fillRect(0,0,1600,900)
 q.globalCompositeOperation='destination-in'
 q.fillStyle=wash;q.fillRect(0,0,1600,900)
 q.restore()
 fade(g,S(430,436,f),()=>g.drawImage(surface,0,0,1600,900))
 glow(g,738,599,296,17,'#ffaf79',.68*gate(425,438,441,465,f))
}
