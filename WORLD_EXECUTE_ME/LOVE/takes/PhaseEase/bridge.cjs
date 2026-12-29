'use strict'
// The orange contact is first a member of a set, then its travelling seam,
// then the foot of a tangent, then the input to the next measurement.
const {glyph}=require('../Bloom/glyph.cjs')
const warm='#FF9568',cold='#B5A0FF'
const mod=(x,n)=>x-n*Math.floor(x/n)
const {nova}=require('../../src/nebula10.cjs')
const {sin:S,cos:C,abs,PI:P}=Math,T=P*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clip=x=>Math.min(1,Math.max(0,x)),mix=(x,y,q)=>x+(y-x)*q
function ease(a,b,f){const t=clip((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
function quick(a,b,f){const t=clip((f-a)/(b-a));return 1-(1-t)**4}
const unit=([x,y,z])=>{const m=Math.hypot(x,y,z)||1;return [x/m,y/m,z/m]}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const along=(a,b,d)=>[a[0]+b[0]*d,a[1]+b[1]*d,a[2]+b[2]*d]
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
function camera(yaw,pitch,roll,zoom,ox=800,oy=450,F=1780){
 const s=S(yaw),c=C(yaw),s1=S(pitch),c1=C(pitch),s2=S(roll),c2=C(roll)
 return ([x,y,z])=>{
   const a=x*c-z*s,d=x*s+z*c,Y=y*c1-d*s1,Z=y*s1+d*c1
   const k=zoom*F/Math.max(370,F-Z)
   return [ox+k*(a*c2-Y*s2),oy+k*(Y*c2+a*s2),Z,k]
 }
}
// Low-resolution Gaussian kernels are shared across frames. They tint only
// the local medium; clear pixels stay the same ink as the adjoining reel.
const {createCanvas}=require('@napi-rs/canvas')
function makeBloom(rgb){
 const s=createCanvas(96,96),ctx=s.getContext('2d')
 const gr=ctx.createRadialGradient(48,48,0,48,48,48)
 for(let j=0;j<=10;j++)gr.addColorStop(j/10,rgb+Math.round(255*(1-j/10)**2.4).toString(16).padStart(2,'0'))
 ctx.fillStyle=gr;ctx.fillRect(0,0,96,96)
 return s
}
const haze=makeBloom(V),aura=makeBloom(L),ember=makeBloom(R)
module.exports=function rhythmPreview(g,f,chart){
 const e=(a,b)=>ease(a,b,f),q=(a,b)=>quick(a,b,f)
 function glow(s,p,r,a){
   if(r<1||a<.002)return
   const save=g.globalAlpha
   g.globalAlpha=save*a
   g.drawImage(s,p[0]-r,p[1]-r,2*r,2*r)
   g.globalAlpha=save
 }
 function disc(p,r,c){
   if(r<.03)return
   if(c===R && r>4)return nova(g,p[0],p[1],r,true)
   g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],r,0,T);g.fill()
 }
 function line(a,b,c,w){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()
 }
 function ring(p,r,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(p[0],p[1],r,0,T);g.stroke()}
 function fill(c){g.fillStyle=c;g.fillRect(0,0,1600,900)}
 function thread(n,fn,col,w){
   g.beginPath()
   for(let j=0;j<=n;j++){const p=fn(j/n);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 g.save();g.lineCap='butt';g.lineJoin='round'
 function wash(a,fn){if(a<.001)return;g.save();g.globalAlpha*=clip(a);fn();g.restore()}
 function skin(p,c,a){
    wash(a,()=>{g.beginPath();for(const v of p)g.lineTo(v[0],v[1]);g.closePath();g.fillStyle=c;g.fill()})
 }
 function target(p,k){
   const r=17*p[3]*k
   if(r<.2)return
   nova(g,p[0],p[1],r,false)
 }
 function environment(center,amount){
   glow(haze,center,821,.235*amount)
   glow(aura,[center[0]+104,center[1]-43],469,.079*amount)
 }
 if(f<665){
   fill(K)
   // A tilted winding upstream, a local quadratic at the downstream end.
   const rise=e(443,467),release=e(622,655)
   const a=rise*(1-release)
   const {run,first,span}=require('../SinLinger/timing.cjs')
   const point=run(f)
   const yaw=-.61*e(443,474)+.73*e(468,504)+.431*e(495,526)-.301*e(520,555)-.809*e(547,578)+.37*e(579,602)+.189*release
   const roll=-.115*e(443,479)+.245*e(467,497)-.305*e(500,525)+.24*e(517,545)-.286*e(536,573)+.291*e(572,606)-.07*release
   const pitch=.224*rise-.57*e(477,526)+.695*e(524,568)-.195*e(572,598)-.154*release
   const track=e(468,597)*(1-e(612,654))
   const long=e(447,471)*(1-e(475,497))
   const quick=e(503,526)*(1-e(526,548))
   const pull=e(551,567)*(1-e(574,591))
   const cast=e(595,616)*(1-e(613,643))
   const kick=long+quick+pull+cast
   const effort=e(569,596)*(1-e(598,621))
   // Ease the lateral follow through the crest, then share the original
   // forward pan. The travelling light keeps moving through the reversal.
   const drift=93*e(534,551)*(1-e(552,566))
   const ox=800+drift-T*292*.268*(1-e(443,616))+177*long+123*quick+137*pull-102*effort+88*cast
   const oy=450+11*a-43*long+30*quick-28*pull-21*effort-24*cast
   const zoom=1+.244*track+.08*kick+.141*effort-.248*e(507,530)*(1-e(532,555))-.11*cast
   // Arc through the reversal. Aim along the local mean of nearby heights,
   // so the carriage is never yanked down and up by one fast half-turn.
   const py=t=>183*a*S((run(t)-first)*T/span-1.32)
   const window=4.7+3.4*quick+1.65*cast
   let h=0,w=0
   for(let j=-12;j<=12;j++){
      const u=j/12,q=(1-u*u)**2
      h+=q*py(f+window*u);w+=q
   }
   // Hold the forecast in a steady frame of reference. In particular do
   // not transmit the half-turn's fast vertical reversal to the camera.
   const still=e(516,526)*(1-e(541,550))
   const lift=mix((h/w-py(f))*.9*zoom,-7*(1-e(526,540))+2*e(526,540),still)
   const cam=camera(yaw,pitch,roll,zoom,ox-S(roll)*lift,oy+C(roll)*lift,1850-220*track)
   const baseAt=t=>[T*292*(t-point),183*a*S((t-first)*T/span-1.32),0]
   const bend=f<471?require('./wind.cjs')(g,{f,e,cam,point,baseAt,glow,haze,wash,skin,thread,line,disc}):(t,p)=>p
   const curve=t=>bend(t,baseAt(t))
   const real=t=>cam(curve(t))
   const p=real(point)
   const active=e(447,470)*(1-e(623,640))
   environment(cam([0,0,-340]),active)
   require('../PhaseLink/projection.cjs')(g,{cam,curve,a,point,first,span,active,kick:long*.92+.66*e(516,530)*(1-e(530,544))+.92*pull+.09*cast,glow,haze,ember,wash,skin,thread,line,disc,ring,e})
   // Receding horizontal reference and its projection onto the sample.
   // The same short graduations become the next shot's x ruler.
   const axis=t=>cam([T*292*(t-point),248*active,0])
   const station=Math.floor(point*20)
   wash(.48*active,()=>{
     const A=axis(point),U=axis(point+.12)
     const d=unit([U[0]-A[0],U[1]-A[1],0])
     line(along(A,d,-2400),along(A,d,2400),V,1.72)
     for(let i=station-30;i<=station+30;i++){
       const h=i%4?4:9
       const x=T*292*(i/20-point)
       line(cam([x,248*active+h,0]),cam([x,248*active-h,0]),L,i%4?1.2:2.4)
     }
   })
   if(chart){
     require("../PhaseLink/crest.cjs")(g,{f,e,cam,point,first,span,chart,active,run,glow,haze,ember,wash,skin,thread,line,disc,ring})
     g.restore();return
   }
   const exact=t=>real(point+(t-.5)*(1+3.4*a+1.56*(1-e(444,462)))+.268*(1-e(443,616)))
   wash(.19*a,()=>thread(720,exact,V,21))
   thread(720,exact,W,4.95)
   // The wake is drawn on the same material samples as the white wire.
   // An exposure of four frames shortens naturally at the measuring point.
   const wake=run(f)-run(f-(4-1.34*quick+1.2*cast)),tail=real(point-wake)
   const heat=clip(wake/.062)*active
   if(heat>.001){
      const trace=t=>real(point-wake*(1-t))
      const tint=g.createLinearGradient(tail[0],tail[1],p[0],p[1])
      tint.addColorStop(0,'#FF552900');tint.addColorStop(.56,'#FF6739CB');tint.addColorStop(1,'#FFDEAB')
      wash(heat*.30,()=>thread(42,trace,tint,21))
      wash(heat,()=>thread(42,trace,tint,7.5))
   }
   // Samples left behind are indexed by t, and stay on the actual wave.
   for(let i=station-30;i<=station+30;i++){
     const t=i/20,s=real(t),past=t<point
     const d=ease(.002,.036,abs(t-point))*(1-ease(1.05,1.4,abs(t-point)))
     wash(active*(past?.78:.58)*d,()=>{
       disc(s,i%2?4.2:6.6,K)
       ring(s,i%2?4.2:6.6,past?L:V,i%2?1.7:2.34)
     })
   }
   // The central iterations (473 to 617) are passed through unmodified.
   glow(ember,p,128+65*effort,active*(.72+.2*effort))
   nova(g,p[0],p[1],18*p[3],true)
   disc(p,7.3*active,'#FFD5AC')
   g.restore();return
 }
}
module.exports.samples=require('../SinLinger/timing.cjs').samples
