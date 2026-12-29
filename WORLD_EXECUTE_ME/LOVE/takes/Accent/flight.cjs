'use strict'
const {painter,S,E,seq,mix,H}=require('../Legato/draw.cjs')
const {time}=require('../Legato/cadence.cjs')
const {read,tilt,focus}=require('./tempo.cjs')
const {signal}=require('../Glyph/rig.cjs')
const {camera}=require('../Glyph/flight.cjs')
const chord=require('../Legato/chord.cjs')
const v3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const {sin,cos,exp,PI}=Math
const bell=(v,x)=>exp(-((v/x)**2))
const vault=require('../Glyph/vault.cjs')
const fabric=require('../Glyph/fabric.cjs')
const loom=require('../Glyph/loom.cjs')
const leaves=require('./blades.cjs')

// Resolve the receiving cursor in the original time and perspective. Both
// the product and the light move along this one projection as the words enter.
function receiver(t){
 const f=time(t),map=camera(f,t).map,e=(a,b)=>E(a,b,f)
 const ramp=e(705,758),u=e(728,756),a=.156-.204*ramp,k=.83+.15*ramp
 const x=128+422*u,y=60-39*(1-u)
 const hook=[690-134*e(690,710)+302*e(705,729),-182+34*e(693,728),9120]
 const knot=map(v3([858,-181,9120],hook,e(693,726)))
 return v3(v3(map(signal(t)),knot,e(700,712)),
           [800+k*(x*cos(a)-y*sin(a)),450+k*(x*sin(a)+y*cos(a)),1,1020],e(719,728))
}

module.exports=function paint(g,f,n,t){
 const d=painter(g),{star,glow,bg,alpha,grad}=d
 const cam=camera(f,n),map=cam.map
 const p=map(signal(n))
 const point=focus(t,t<680?p:receiver(t))
 const frame=time(t)
 // The dim text beneath the product is held back, then meets the
 // original sentence before the cursor starts filling the blank.
 chord(g,frame-3.6*S(701,710,t)*(1-E(711,724,t)))
 alpha(1-S(661,690,n),()=>{
    bg(grad(0,0,1200,1050,'#100D25','#17122C','#100C1E'))
    glow([1470,155],930,'#584BC5',.35)
    glow([100,690],680,'#8C4C92',.15)
    glow([745,390],840,'#5841B0',.21)
 })
 alpha((1-.91*S(638,655,n))*(1-.23*S(628,637,n)*(1-S(642,655,n))),()=>{fabric(g,n,cam);vault(g,n,cam,point,false)})
 leaves(g,n,cam,point,t)
 alpha(1-S(641,653,t),()=>loom(g,n,cam,point))
 // Fade out just the old strand as it hands off to the illuminated asterisk.
 const trailAlpha=(1-S(651,668,t))*(.3+.7*S(628,641,n))
 if(trailAlpha>.002){
   const line=seq(32,u=>{
     const q=map(signal(n-(1-u)*(4+6*S(628,641,n))))
     return [q[0]+point[0]-p[0],q[1]+point[1]-p[1]]
   })
   d.shape(line,'#EC4C2B',3,trailAlpha)
   d.shape(line,H,1.5,trailAlpha)
 }
 const a=read(t),mult=S(667,671,a)*(1-S(683,687,a))
 const r=(43+5*bell(f-656,19))*(1-.28*(1-S(624,642,n)))
 star(point,r*(1-.32*mult),true,1-E(722,740,frame))
 if(mult>.005){
   const angle=tilt(a)+.31*(1-mult)
   const [x,y]=point
   for(const w of [11,5])for(let k=0;k<3;k++){
     const dx=cos(angle+PI*(k+.5)/3)*21*mult,dy=sin(angle+PI*(k+.5)/3)*21*mult
     d.shape([[x-dx,y-dy],[x+dx,y+dy]],w===11?'#B32E18':'#FFF7DC',w,mult)
   }
 }
 alpha((1-S(638,652,n))*(1-.4*S(628,637,n)),()=>vault(g,n,cam,point,true))
}
