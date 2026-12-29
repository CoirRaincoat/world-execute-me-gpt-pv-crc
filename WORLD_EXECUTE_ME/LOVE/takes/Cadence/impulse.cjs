'use strict'
// The light slit and the two bevels share the same scattering plane.
// Streak length is sampled from actual motion in this plane.
const {painter,seq,E,S,clamp,W,L,H}=require('./draw.cjs')
const {sin,cos,PI,exp,atan2,min}=Math
const amber='#FF8141',ice='#A9AAFF',platinum='#FFFCF3'
const sq=x=>x*x
const hash=n=>{let v=sin(8.163*n+2.19)*43758.5453;return v-Math.floor(v)}
const chips=Array.from({length:64},(_,i)=>{
  const u=k=>hash(11*i+k)
  const side=i%2?-1:1
  const heavy=i%7===1
  const glyph=i%11===3?'{};,[]'[Math.floor(i/11)]:null
  return {heavy,glyph,delay:1+u(1)*6,life:22+u(2)*17,
    a:(side<0?PI:0)-.19+(u(3)-.5)*(i%3?1.63:2.65),
    z:u(4)*1.28-.94,r:252+363*u(5),twist:(u(6)-.5)*.96,
    size:heavy?4.1+2.2*u(7):1.32+2.06*u(7),
    tint:side<0?(i%3?amber:H):(i%3?ice:L),phase:PI*u(8)}
})
module.exports=function impulse(g,frame,cx,cy){
  if(frame<904||frame>=952)return
  const d=painter(g),t=frame-904
  g.save()
  g.translate(cx,cy)
  g.globalCompositeOperation='screen'
  const fast=exp(-sq(t/4.6)),rise=S(0,4,t),peak=exp(-sq((t-3)/3.3))
  const spark=(length,width,angle,tint,opacity)=>{
    const a=length*cos(angle),b=length*sin(angle),u=width*sin(angle),v=width*cos(angle)
    d.shape([[-a,-b],[-u,v],[a,b],[u,-v]],tint,0,opacity)
  }
  // A sharp contact, then the reflected image briefly slides up the lens.
  if(t<16){
    const L=162+139*rise-117*S(4,13,t)
    d.glow([0,0],185+52*rise,amber,.86*fast)
    d.glow([0,0],71+28*peak,'#FFE4AF',fast)
    spark(L,4+6*fast,-.19,amber,.68*fast)
    spark(L*.9,2.4,-.19,platinum,.94*fast)
    spark(46+56*peak,4.3,1.38,W,.93*fast)
    spark(43+25*peak,2,-1.03,L,.88*fast)
    d.ball([0,0],6+7*fast,W,fast)
    for(const k of [-1,1]){
      const x=k*(52+229*E(0,12,t))
      d.glow([x,-.19*x],50+12*k,k===1?ice:amber,.44*peak)
    }
  }
  // Only a short arc of each bevel catches the light at any one time.
  const travel=1-(1-clamp(t/25))**2.2
  const spec=S(0,4,t)*(1-E(9,23,t))
  if(spec>.001)for(const side of [0,PI]){
    const xy=(u,offset)=>{
      const theta=side-1.66+1.04*travel+u*.99
      const r=(42+416*travel)*offset
      const k=1/(1-.27*travel*sin(theta))
      return [k*r*cos(theta),k*r*(.56*sin(theta)-.21*cos(theta))]
    }
    const c=side?H:L
    d.shape(seq(34,u=>xy(u,1)).concat(seq(34,u=>xy(1-u,.954))),c,0,.105*spec)
    for(const offset of [1.007,1,.986]){
      const path=seq(34,u=>xy(u,offset))
      d.shape(path,d.grad(...path[0],...path[34],c+'00',offset===1?W:c,c+'00'),offset===1?2.5:1,.94*spec)
    }
    d.glow(xy(.52,1),69,c,.48*spec)
  }
  for(const p of chips){
    const age=t-p.delay
    if(age<=0||age>=p.life)continue
    const pos=(time)=>{
      const u=clamp(time/p.life)
      const progress=1-(1-u)**2.7
      const turn=p.a+p.twist*sq(progress)
      const scale=1/(1-.65*p.z*progress)
      const r=scale*p.r*progress
      return [r*cos(turn),r*.72*sin(turn)-36*progress,scale]
    }
    const [x,y,z]=pos(age),[tx,ty]=pos(age-(p.heavy?2.04:1.26))
    const angle=atan2(y-ty,x-tx)
    const a=S(0,3.7,age)*(1-E(.34,1,age/p.life))*(1-S(20,46,t))
    if(a<.002)continue
    const r=p.size*z,thin=.69+.31*sin(p.phase+age*.34)
    if(p.glyph){
      d.mark(p.glyph,[x,y],min(32,23*z),p.tint,.88*a,.34*sin(.19*age+p.phase),'Consolas','bold')
      continue
    }
    const u=r*thin*sin(angle),v=r*thin*cos(angle)
    const q=[x+r*1.85*cos(angle),y+r*1.85*sin(angle)]
    const tail=[tx-1.6*r*cos(angle),ty-1.6*r*sin(angle)]
    d.shape([tail,[x-u,y+v],q],p.tint,0,.85*a)
    d.shape([tail,[x+u,y-v],q],W,0,a*(.48+.46*thin))
    if(p.heavy){
      d.glow([x,y],r*8,p.tint,.58*a)
      d.ball([x,y],r*.48,platinum,.94*a)
    }
  }
  g.restore()
}
