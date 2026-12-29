'use strict'
const {cue}=require('../../src/space5.cjs')
const {run,first,span}=require('../SinLinger/timing.cjs')
const {PI,cos,sin,abs,exp}=Math, tau=2*PI
const U=292*tau
const mix=(a,b,t)=>a+(b-a)*t
const lilac='#C9BAFF',ink='#9275F9',milk='#FFF4EC',warm='#FF9465'

module.exports=function winding(g,{f,e,cam,point,baseAt,glow,haze,wash,skin,thread,line,disc}){
 // Give the fibre bundle a gentle swell as it leaves the circumference.
 // The first rim, its scale and its moving sector do not appear together.
 const wind=cue(382,434,f,.46,.39),flat=e(445,466)
 const show=cue(391,432,f,.39,.46)*(1-e(445,459))
 const rim=e(394,419)*(1-e(436,449))
 const scale=e(406,427), sector=e(417,430)
 const lift=wind*(1-flat)
 const angle=1.006*(1-e(417,456))
 const yaw=cos(angle),depth=sin(angle)
 const phi=(run(f)-first)*tau/span-1.32-4.97*(1-cue(392,454,f,.47,.33))
 const radius=183+18*e(396,427)*(1-e(427,460))
 const pitch=mix(132,292*span,e(421,458))
 const center=f<443 ? (point-.5)*U : 0
 // x is the unwrapped angle in radians. Turn the entire helical axis
 // into the film plane and let the samples keep their vertical ordinate.
 const bank=-.082*(1-e(417,456))
 function xyz(x,r=1,a=phi+x){
   const h=x*pitch,z=radius*r*cos(a)
   return [center+h*yaw-z*depth, bank*h+radius*r*sin(a), h*depth+z*yaw]
 }
 // Feed the cut end through the frame before the side view. A deeper
 // turn needs a longer strand than the original, nearly straight exit.
 const extraRun=.20+.56*e(394,417)
 function bend(t,base){
   let u=t-point
   if(f<443){
      // Allow the two cut ends to pass the lens before the coil opens.
      const side=u<0?point:1-point
      const v=Math.min(1,abs(u)/side)
      u+=Math.sign(u)*v*v*v*(u<0?.68:extraRun)
   }
   const h=xyz(tau*u/span)
   return [mix(base[0],h[0],lift),mix(base[1],h[1],lift),mix(base[2],h[2],lift)]
 }
 if(show>.0001){
   // Invert the stretched end mapping so both ends of every radius
   // stay attached to their actual material point during the turn.
   const origin=baseAt(point)
   const wheel=(a,r=1)=>cam(xyz(0,r,a).map((n,i)=>mix(origin[i],n,lift)))
   const at=(x,r=1)=>{
     const v=x*span/tau
     let u=v
     if(f<443){
        const side=u<0?point:1-point,extra=u<0?.68:extraRun
        for(let i=0;i<7;i++){
           const c=extra*(u/side)**2/side
           u-=(u*(1+c)-v)/(1+3*c)
        }
     }
     const b=baseAt(point+u),q=xyz(x,r)
     return cam(b.map((n,i)=>mix(n,q[i],lift)))
   }
   const hub=at(0,0),head=at(0)
   const dial=rim
   glow(haze,hub,760,.33*show)
   glow(haze,at(4,0),610,.19*show)
   // The axis and the helix use a common angular ruler. Each rib is a
   // radius of the preceding wheel sampled at one of its 96 addresses.
   const dx=tau/96
   wash(show,()=>{
     g.setLineDash([12,10]);thread(120,u=>at(-9+22*u,0),lilac,1.55);g.setLineDash([])
   })
   for(let j=-150;j<205;j++){
      const v=j*dx,u=v+dx,speed=exp(-.043*abs(j))
      const p=at(v),q=at(u),b=at(v,0),c=at(u,0)
      if(Math.min(p[0],q[0],b[0],c[0])>1680||Math.max(p[0],q[0],b[0],c[0])<-80)continue
      const light=.5+.5*cos(2*(phi+v)-1.24)
      const alpha=show*(.75+.25*light)*(1-.57*(1-e(428,447))*Math.min(1,Math.max(0,(abs(v)-1.62)/2.8)))
      const heat=j<0?exp(j/6):0
      skin([p,q,c,b],ink,alpha*(.038+.11*light+.055*speed))
      skin([p,q,at(u,.89),at(v,.89)],lilac,alpha*(.12+.22*light))
      if(heat>.01)skin([p,q,c,b],warm,.28*heat*show)
      wash(alpha*(j%12===0?.78:j%4===0?.44:.21),()=>{
         line(b,p,j%12?lilac:milk,j%12?1.2:2.15)
         if(j%4===0)disc(p,j%12?3.05:4.35,milk)
      })
      wash(alpha*(.38+.42*light),()=>{
        line(at(v,.89),at(u,.89),lilac,1.6)
        line(at(v,1.075),at(u,1.075),ink,1.33)
      })
   }
   wash(dial,()=>{
     const disk=Array.from({length:96},(_,j)=>wheel(j*dx))
     skin(disk,'#281A54',.34*scale)
     wash(.25,()=>thread(124,u=>wheel(tau*u),ink,13))
     thread(124,u=>wheel(tau*u),lilac,2.9)
     thread(124,u=>wheel(tau*u,1.145),ink,1.67)
     wash(scale,()=>{for(let j=0;j<96;j++){
        const a=j*dx
        const d=j%24===0?.164:j%6===0?.104:.044
        line(wheel(a,1.03),wheel(a,1.03+d),j%6?lilac:milk,j%6?1.28:2.55)
        if(j%24===0)line(hub,wheel(a),'#A597EB96',1.62)
     }})
     wash(sector,()=>{
     const fan=[hub,...Array.from({length:37},(_,j)=>wheel(phi-1.36+j*1.36/36))]
     skin(fan,warm,.23)
     thread(36,u=>wheel(phi-1.36+u*1.36),warm,5.5)
     })
   })
   // As the rim rolls edge-on, leave just the height measurement.
   wash(show,()=>{
     line(hub,head,'#FFC096',3.5)
     disc(hub,6.6,milk)
   })
 }
 return bend
}
