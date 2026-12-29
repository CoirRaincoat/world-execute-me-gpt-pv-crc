'use strict'
// B0 is global frame 886. Draw both sides of the edit from the same hinge.
const D=require('./type.cjs'),{S,E,clamp,mix}=D
const {nova}=require('../../src/nebula10.cjs')
const {glow}=require('../../src/light6.cjs')
const {pin}=require('../../src/blossom7.cjs')
const {cue}=require('../../src/space5.cjs')
const dragon=require('../../src/dragon.cjs')
const {sin,cos,PI}=Math
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const line=(g,x1,y1,x2,y2,c,w)=>{
 g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function state(f){
 const t=clamp((f+13)/13)
 const a=.52*(1-t*t*(.45+.55*t))+.026*sin(PI*S(-20,-13,f))
 const pan=cue(28,56,f,.28,.36)
 const travel=1176*E(4+13*S(0,37,f),56,f)
 return {a,pan,travel,x:1679*pan,y:686-152*pan,dx:555-224*cos(a),dy:-224*sin(a)}
}
function hinge(g,f,lead=false){
 const {a,pan,travel,x,y,dx,dy}=state(f),at=331-travel
 const spark=f<0?0:1-E(0,11,f)
 const alpha=S(-23,-14,f)
 g.save()
 if(!lead){
   g.fillStyle=K;g.fillRect(0,0,1600,900)
 }
 g.translate(x,y)
 if(!lead)line(g,-2000,0,331,0,W,5)
 g.globalAlpha=alpha
 line(g,555,0,555+655*E(-23,-7,f),0,W,5)
 line(g,555,0,dx,dy,R,13)
 nova(g,555,0,19,false)
 if(!lead){
   g.globalAlpha=.1+.9*S(3,12,f)
   nova(g,331,0,19,false)
   g.globalAlpha=1
   line(g,at,0,331,0,R,6+14*pan)
   if(spark>0){
     glow(g,331,0,142+19*f,'#FF6633',.77*spark)
     g.globalAlpha=spark
     line(g,331-17*f,0,331+15*f,0,'#FFEABD',3)
     line(g,331,-36-3*f,331,36+3*f,'#FFF6D8',2.6)
     g.globalAlpha=1
   }
   nova(g,at,0,18+15*spark,true)
   if(f<26){
     const z=S(0,26,f)
     g.beginPath();g.rect(0,-695*z,1600,915*z);g.clip()
   }
   g.translate(1160,425-y);g.scale(1.36,1.36);g.translate(-920,-428)
   dragon.withPin(g,pin,()=>dragon(g,f/88,[W,L,V,K],ctx=>{
     line(ctx,921,523,921,534,K,4)
     nova(ctx,921,552,20,false)
   }))
 }
 g.restore()
}
module.exports={state,hinge}
