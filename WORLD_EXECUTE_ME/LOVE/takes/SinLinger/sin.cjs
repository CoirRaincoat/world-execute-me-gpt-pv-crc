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
// Unit-speed middle with two-frame cosine ramps. This lets the nib
// traverse the visible portion of the next crest without a mid-stroke snap.
function stroke(t,frames=14,ramp=2){
   if(t<=0)return 0
   if(t>=frames)return 1
   const edge=u=>(u-ramp*S(P*u/ramp)/P)*.5
   const length=frames-ramp
   if(t<ramp)return edge(t)/length
   if(t>frames-ramp)return 1-edge(frames-t)/length
   return (t-ramp*.5)/length
}
module.exports=function rhythmPreview(g,f){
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
   // On release all the fibres share one ordinate. Only that limiting
   // centreline survives, and its derivative becomes the predictor.
   const rise=e(443,467),release=e(622,655)
   const a=rise*(1-release)
   const {run,samples,first,span}=require('./timing.cjs')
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
   const curve=t=>[T*292*(t-point),183*a*S((t-first)*T/span-1.32),0]
   const real=t=>cam(curve(t))
   const p=real(point)
   const active=e(447,470)*(1-e(622,649))
   environment(cam([0,0,-340]),active)
   require('./sin-phase.cjs')(g,{cam,curve,a,point,first,span,active,kick:long*.92+.66*e(516,530)*(1-e(530,544))+.92*pull+.09*cast,glow,haze,ember,wash,skin,thread,line,disc,ring,e})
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
   const exact=t=>real(point+(t-.5)*(1+3.4*a)+.268*(1-e(443,616)))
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
   // Previously measured points, still attached to material addresses.
   for(const [hit,dt,catchUp] of samples){
      // The tick at the predicted time is engraved on the ruler only
      // when the carriage reaches the measured ordinate.
      const at=hit+catchUp
      const response=e(at-3,at)*(1-e(at,at+Math.min(catchUp*.54,12)))*active
      if(response>.001){
         const arrival=run(hit)+dt,contact=real(arrival),base=axis(arrival)
         const size=10+(at===610?63:37)*e(at-1,at+10)
         wash(response,()=>{
            // On the second pass only the axis is stamped. The light is
            // carried away by the runner, not left on the sampled curve.
            if(at!==554){
               glow(ember,contact,163,.75)
               ring(contact,size,'#FFC294',2.7)
            }
            const x=T*292*(arrival-point)
            const tick=h=>cam([x,248*active+h,0])
            line(tick(-14),tick(14),warm,4.2)
            glow(ember,base,63,.72)
         })
      }
      const t=run(hit)
      const a=e(at-7,at+1)*(1-e(at+4,at+12))*active
      if(a<.005)continue
      const s=real(t)
      wash(a,()=>{disc(s,10,K);ring(s,10,warm,2.6);disc(s,3.2,W)})
   }
   // First correct gradually. Run the second observation straight out
   // of the rebound. On the third, wind up and release in the last six frames.
   let charge=0,absorbed=null
   function forecast(trial){
      const [hit,dt,lag]=samples[trial]
      const merge=trial===1
      const at=hit+lag
      const closing=merge?e(at-5,at):0
      if(merge)charge=e(at-2.7,at)*(1-e(at,at+9))
      const observe=[e(492,499),e(536,541),e(590,596)][trial]
      const correct=[e(502,523),stroke(f-544,9,2.5),e(601,609)][trial]
      const show=[e(478,486)*(1-e(521,530)),e(527,531)*(1-e(at+2,at+11)),e(577,584)*(1-e(607,618))][trial]*active
      if(show>.001){
         // Hold the observation fixed once made. The orange emitter then
         // sweeps through its actual sample while the old tangent recedes.
         const settle=e(hit-7,hit)
         const origin=merge?run(hit):mix(point,run(hit),settle),o=curve(origin),base=cam(o)
         const slope=delta(curve(origin+.0001),curve(origin-.0001))
         const predict=along(o,slope,dt/.0002)
         const sample=curve(origin+dt),s=cam(sample),tip=cam(predict)
         // Convert the desired screen fraction into a fraction on the
         // perspective-projected tangent. All the ribs use this same parameter.
         const fraction=merge?stroke(f-hit+14):0
         const travel=[e(480,496),fraction*base[3]/mix(tip[3],base[3],fraction),
             e(579,592)-.26*e(592,598)+.26*e(598,603)][trial]
         const measure=merge?1-e(at-4,at+3):1
         const moving=cam(lerp(o,predict,travel))
         const runner=cam(lerp(predict,sample,correct))
         // Draw from the fixed material sample. The guide cannot swing
         // ahead of the nib while the runner is still climbing the wave.
         const guide=merge?travel:1,tangent=unit(slope)
         const start=cam(along(o,tangent,-124*guide))
         const far=cam(along(lerp(o,predict,guide),tangent,65*guide))
         wash(show,()=>{
            // The swept area between tangent and true ordinate vanishes
            // along with the measured error. Each subsequent step is smaller.
            const sampleAt=u=>curve(origin+u*dt)
            const residual=u=>cam(lerp(lerp(o,predict,u),sampleAt(u),correct))
            const wedge=[base]
            for(let j=1;j<=32;j++)wedge.push(residual(travel*j/32))
            for(let j=32;j>=1;j--)wedge.push(cam(sampleAt(travel*j/32)))
            skin(wedge,warm,.29*(1-correct))
            wash(.67*(1-correct),()=>{
               for(let j=1;j<12;j++){
                 const u=j/12
                 if(u>travel)break
                 wash(ease(u-.015,u+.06,travel),()=>line(residual(u),cam(sampleAt(u)),warm,1.52))
               }
               thread(32,u=>residual(u*travel),'#FFEDCB',2.4)
            })
            line(start,far,L,1.95)
            line(base,moving,K,9.4);line(base,moving,warm,4.4)
            const anchor=axis(origin),end=axis(origin+dt)
            const mid=axis(origin+dt*.5)
            wash(.77*measure*travel*(merge?e(533,541):1),()=>{
               g.setLineDash([5,9]);line(base,anchor,L,1.5);line(s,end,L,1.5);g.setLineDash([])
               line(anchor,end,warm,3.8)
               const theta=Math.atan2(end[1]-anchor[1],end[0]-anchor[0])
               for(const sign of [-1,1])glyph(g,sign<0?'d':'t',mid[0]+sign*11*C(theta),mid[1]+35+sign*11*S(theta),37,W,1,theta)
               for(const h of [anchor,end])line([h[0],h[1]-8],[h[0],h[1]+8],W,2.9)
            })
            wash(observe*measure,()=>{
              const dx=tip[0]-s[0],dy=tip[1]-s[1],len=Math.hypot(dx,dy)||1
              const n=[-dy/len,dx/len,0]
              line(tip,s,K,9.5);line(tip,s,L,2.2)
              line(runner,s,warm,5.1)
              const divisions=8>>trial
              for(let i=0;i<=divisions;i++){
                const tick=cam(lerp(predict,sample,i/divisions))
                const h=i%(divisions/2)===0?12:6
                line(along(tick,n,-h),along(tick,n,h),i>=correct*divisions?W:V,2.5)
              }
              if(!merge){
                glow(aura,s,110,.56)
                target(s,.97*observe)
              }
              wash(1-e(hit+4,hit+12),()=>ring(s,17+26*e(hit,hit+9),L,2.1))
            })
            const head=cam(lerp(lerp(o,predict,travel),sample,correct))
            const radius=1-closing
            wash((1-.7*correct)*radius,()=>disc(head,15*radius,K))
            wash(radius,()=>ring(head,16*radius,warm,4.3))
            wash(.79*correct,()=>ring(tip,13,L,2.2))
         })
         // Keep the sample fixed. As the last gap closes, its light
         // stretches back along the measured arc into the runner.
         if(merge && observe>0 && f<at){
            const t=origin+dt,remaining=1-closing
            const bridge=e(at-7,at-1)
            const front=real(mix(t,point,.24*closing))
            wash(bridge*observe,()=>{
               const arc=u=>real(mix(point,t,u))
               const ink=g.createLinearGradient(p[0],p[1],s[0],s[1])
               ink.addColorStop(0,'#FFE3B6')
               ink.addColorStop(.58,'#F6EFFF')
               ink.addColorStop(1,'#AF9EFF')
               wash(.24,()=>thread(24,arc,ink,17))
               thread(24,arc,ink,6.7)
            })
            glow(aura,front,110,observe*.56*remaining)
            absorbed={front,r:.97*observe*(1-.58*closing*closing)}
         }
      }
   }
   // Let the new line enter from the right as the preceding trial
   // leaves on the left. No change to its contact or to the camera.
   if(f<530)forecast(0)
   if(f>527 && f<568)forecast(1)
   if(f>=568)forecast(2)
   glow(ember,p,128+65*effort+51*charge,active*(.72+.2*effort+.24*charge))
   if(charge>0)glow(aura,p,94,.43*charge)
   nova(g,p[0],p[1],18*p[3]*(1+.43*charge),true)
   disc(p,(7.3+3.4*charge)*active,'#FFD5AC')
   if(absorbed)target(absorbed.front,absorbed.r)
   if(charge>0)wash(charge,()=>disc(p,8.5,'#FFFEF6'))
   g.restore();return
 }
}
module.exports.samples=require('./timing.cjs').samples
