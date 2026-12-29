'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const makeTools=require('./instrument.cjs')
const measure=require('./dynamics.json')
const {fps,frames}=measure
const beat=60/measure.bpm, at=b=>measure.phase+b*beat
const cuts=[0,at(24),at(64),at(96),at(128),at(160),at(224),at(272),at(319),at(335),at(384),at(416),frames/fps]
const fences=cuts.map(t=>Math.round(t*fps))
const names=['sky','meeting','question','dance','bloom','paper','absence','test','read','tunnel','choice','promise']
const clamp=x=>Math.max(0,Math.min(1,x))
const sm=x=>(x=clamp(x),x*x*(3-2*x))
const mix=(a,b,x)=>a+(b-a)*x
function project(w=1920){
 const canvas=createCanvas(w,w*9/16), tools=makeTools(canvas,createCanvas)
 const {c,atmosphere,dial,glass,save,end,move,glow,ink,red,box,ring,finish,ramp}=tools
 function draw(n){
   const i=fences.findIndex(k=>k>n)-1
   if(i<0)throw new RangeError(String(n))
   const t=n/fps,b=(t-measure.phase)/beat, u=clamp((t-cuts[i])/(cuts[i+1]-cuts[i]))
   const [low,voice,air,attack]=measure.env[n]
   const hit=Math.exp(-5*((b+100.035)%1))
   const z={t,b,u,n,low,voice,air,attack,hit,i,at,beat}
   c.setTransform(w/1600,0,0,w/1600,0,0);c.lineCap='round';c.lineJoin='round'
   save()
   if(i===0){
     require('./sky.cjs')(c,11.05*u,createCanvas)
     const h=ramp(.785,1,u)
     if(h>0){
       save(h);atmosphere(t);move(800,450);dial(t,(b-24)/16,1);glass(t,.91)
       glow(0,-277,90,ink,.9);tools.disk(0,-277,5,ink);end()
     }
   }else if(i===5){
     require('./city.cjs')(c,29.5*u,createCanvas)
     if(u<.03){save(.58*(1-ramp(0,.03,u)));box(0,0,1600,900,'#fff0c9');end()}
     if(u>.962){
       save(ramp(.962,1,u));let r=1200*(1-ramp(.96,1.011,u))
       move(800,450);ring(r,'#ebc389',18);ring(r+15,'#11282a',8);end()
       save(ramp(.97,1,u));box(0,0,1600,900,'#0d2224');end()
     }
   }else if(i===8){
     atmosphere(t)
     tools.reveal(16.5+5*u)
   }else if(i===9){
     // Exact cut to the tunnel at the returning drum / guitar attack.
     const p=u*(at(384)-at(335))
     const local=b<352?p*7.6/(17*beat):7.6+14.3*clamp((b-352)/32)
     require('./corridor.cjs')(c,local,createCanvas)
     if(u<.025){
       save(1-ramp(0,.025,u));atmosphere(t);tools.reveal(21.5);end()
     }
   }else{
     atmosphere(t)
     if(i===1||i===2)require('./duet.cjs')(tools,z)
     if(i===3||i===4||i===6)require('./flower.cjs')(tools,z)
     if(i===7)require('./fracture.cjs')(tools,z)
     if(i>=10)require('./ending.cjs')(tools,z)
   }
   end()
   if(i!==5)finish(t)
   if(t<.18||t>211.16){save(1-ramp(0,.18,t)+ramp(211.16,211.87,t));box(0,0,1600,900,'#010505');end()}
   return canvas
 }
 return draw
}
module.exports={project,frames,fps,cuts,fences,names,at}
