'use strict'
const {painter,S,E,seq,mix,W,H}=require('../Legato/draw.cjs')
const track=require('./path.cjs')
const camera=require('../Glyph/flight.cjs').camera
const chord=require('../Legato/chord.cjs')
const v3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const {sin,cos,exp}=Math
const bell=(v,x)=>exp(-((v/x)**2))
const ruby='#EC4C2B'
module.exports=function paint(g,f,n){
 const d=painter(g)
 const {star,glow,bg,alpha,grad}=d
 if(n<493)return require('./lookup.cjs').opening(g,n,d)
 const cam=camera(f,n),map=cam.map
 const point2=map(track(n))
 const e=(a,b)=>E(a,b,f),life=(a,b,c,d)=>e(a,b)*(1-e(c,d))
 const hit=([x,y,k,z],r=0)=>z>70&&x> -r&&x<1600+r&&y> -r&&y<900+r
 const line=(pts,c,w,t)=>d.shape(pts.map(map).filter(p=>p[3]>33),c,w,t)
  if(f>=530)chord(g,f)
 else bg(W)
 if(n<690){
   const level=E(523,541,n)
   alpha((1-S(661,690,n)),()=>{
      bg(grad(0,0,1200,1050,'#100D25','#17122C','#100C1E'))
      glow([1470,155],930,'#584BC5',.35)
      glow([100,690],680,'#8C4C92',.15)
      glow([745,390],840,'#5841B0',.21)
      alpha(1-level,()=>bg(W))
      glow([934,463],1060,'#9A69FF',.42*(1-level)*S(502,537,n))
      glow([153,744],775,'#FFAC86',.19*(1-level)*S(502,542,n))
   })
 }
 const fabric=require('../Glyph/fabric.cjs'),vault=require('../Glyph/vault.cjs')
 const entry=n<572,clutter=entry?.33+.67*S(555,571,n):1-.89*S(638,657,n)
 alpha(clutter,()=>{fabric(g,n,cam);vault(g,n,cam,point2,false)})
 if(!entry&&n<709)require('./blades.cjs')(g,n,cam,point2)
 if(n>560&&n<682)alpha(entry?1:1-S(646,667,n),()=>require('../Glyph/loom.cjs')(g,n,cam,point2))
 if(entry)require('./lookup.cjs').lift(g,n,d,cam,point2)
 if(!entry||n>=549)pilot()
 const veil=entry?S(566,571,n):1-S(638,654,n)
 alpha(veil,()=>vault(g,n,cam,point2,true))
 function pilot(){
   // The aperture becomes the baseline, so use the receiving cursor
   // projection for both cores throughout the few overlapping frames.
   const p=point2,ramp=e(705,758),u=e(728,756)
   const a=.156-.204*ramp,k=.83+.15*ramp
   const x=128+422*u,y=60-39*(1-u)
   const hook=[690-134*e(690,710)+302*e(705,729),-182+34*e(693,728),9120]
   const knot=map(v3([858,-181,9120],hook,e(693,726)))
   const point=v3(v3(p,knot,e(700,712)),[800+k*(x*cos(a)-y*sin(a)),450+k*(x*sin(a)+y*cos(a)),1,1020],e(719,728))
   const t=life(499,556,694,715)
   const r=(20+23*e(512,583)+5*bell(f-656,19))*(1-.28*S(568,587,n)*(1-S(624,642,n)))
   if(f>500&&f<715){
     const a=1-S(563,577,n)*(1-S(628,641,n))
     const behind=S(566,572,n)
     const trail=u=>{
       const frame=n-(1-u)*(4+6*a)
       return v3(track(frame),require('../Glyph/rig.cjs').signal(frame),behind)
     }
     line(seq(32,trail),ruby,3,t*(a*.7+.3))
     line(seq(32,trail),H,1.5,t*(a*.82+.18))
   }
   if(hit(point,150)){
     const times=S(667,671,n)*(1-S(683,687,n))
     star(point,r*(1-.32*times),true,1-e(722,740))
     if(times>.005){
       const a=(.69*(1-E(664,675,n))-.063)+.31*(1-times)
       const x=point[0],y=point[1]
       for(const w of [11,5]){
         for(let k=0;k<3;k++){
           const dx=cos(a+Math.PI*(k+.5)/3)*21*times,dy=sin(a+Math.PI*(k+.5)/3)*21*times
           d.shape([[x-dx,y-dy],[x+dx,y+dy]],w===11?'#B32E18':'#FFF7DC',w,times)
         }
       }
     }
   }
 }
}
module.exports.camera=camera
