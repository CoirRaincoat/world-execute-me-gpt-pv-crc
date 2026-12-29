'use strict'
// The remaining continuations pass behind the line being corrected.
// Their order in space stays fixed even when the ranking changes.
const {painter,seq,rig,E,S,mix,T,L,W,H}=require('./draw.cjs')
const {sin,cos,sqrt,atan2}=Math
const {steps}=require('../Learn/trace.json')
const pool=steps[0].candidates.slice(2).map(({word})=>({
 word,prob:steps.slice(0,12).map(v=>v.candidates.find(p=>p.word===word).p)
}))
module.exports=function candidates(g,f){
 const time=E(700,860,f),step=9*E(804,853,f)+E(870,877,f)
 const fade=E(705,755,f)*(1-E(830,894,f))
 if(fade<=0)return
 const {alpha,shape,ball,mark,glow}=painter(g)
 const k=Math.floor(step),lost=E(817,896,f)
 alpha(fade,()=>{
  const project=rig(769+58*time,439,1,.23-.43*time,.32-.38*time,-.14+.28*time,1780)
  for(const sign of [-1,1])for(let j=1;j>=0;j--){
    const path=(u,v=0,z=0)=>{
      const a=(u-.5)*2.7
      const r=1105+j*460
      const lift=424+129*j+164*lost
      return project(r*sin(a),sign*(lift+v-228*(1-cos(a))),z-505*j+156-386*cos(a)+j*125*sin(a))
    }
    for(let i=0;i<4;i++){
      const n=(sign>0?8:0)+4*j+i
      const {word,prob}=pool[n]
      const p=mix(prob[k],prob[k+1],step-k)
      const u=.5+(i-1.5)*.155+sign*(time-.5)*(.21-.09*j)
      const [xx,yy]=path(u,0)
      const clear=sign>0?S(115,330,Math.abs(xx-730)):1-S(770,1080,xx)*S(78,188,yy)*.93
      alpha((j?.68:.94)*clear,()=>{
      const span=.071
      const h=15+116*sqrt(p),c=n%3===1?H:L
      const arc=(v,z)=>seq(26,t=>path(u+span*(t*2-1),v,z))
      const a=arc(0,0),b=arc(h,25)
      shape([...a,...b.slice().reverse()],c,0,.044)
      shape(a,c,1.25,.31)
      shape(b,c,1.1,.24)
      const at=path(u,0)
      const em=32+68*sqrt(p)
      const center=path(u,h*.55,11)
      const slope=atan2(b[19][1]-b[7][1],b[19][0]-b[7][0])
      mark(word,center,em*center[2],c,(.48+sqrt(p))*(j?.58:1),slope,'Bodoni MT','italic')
      for(let s=0;s<13;s++){
        const pos=u+span*(s/6-1),x=path(pos,0)
        shape([x,path(pos,s%6? -6 : -18)],c,1,s%6?.25:.53)
      }
      const dot=path(u,h,25)
      ball(dot,(1+10*sqrt(p))*at[2],W,.89)
      glow(dot,42,c,sqrt(p)*.86)
      })
    }
  }
 })
}
