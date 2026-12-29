'use strict'
// C 463–705. Three identical projected landings turn out to be separated
// in depth. The closest ray hits first (beat 18), the middle ray dives
// underneath it (19). Both rebound and race back alongside the long ray
// (20). Their combined pressure compresses the glass without reaching the
// blue receiver. The three strands then unwind into the original 2½ turns.
const D=require('./type.cjs')
const {S,E,clamp,mix}=D
const {PI,T,K,W,L,V,R,cue,set}=require('../../src/space5.cjs')
const {glow}=require('../../src/light6.cjs')
const {clock,nova}=require('../C1-silhouette/light.cjs')
const {story}=require('../Runtime/chorus.cjs')
const {rig}=require('../Runtime/skies.cjs')
const {plates,ribbon,ball,knot}=require('./wall-plates.cjs')
const rail=require('../Runtime/rail.cjs')
const gallery=require('../Runtime/gallery.cjs')
const caption=require('../Runtime/c.cjs')
const orbit=require('../Runtime/orbit.cjs')
const {sin,cos,max,min,abs,sqrt,exp,hypot,atan2}=Math
const zIn=495,zOut=501,stop=474,receiver=522
// A fixed fraction of the remaining distance is taken per frame. Both
// faces stay strictly between the centres as the glass yields under load.
const originalGap=receiver-stop
const gapAt=f=>2.4+(originalGap-2.4)*exp(-.072*max(0,f-586))
const glassZ=(f,z)=>receiver-(receiver-z)*gapAt(f)/originalGap
const starts=[-1940,-970,0]
const time=f=>story(f*13/360)
function layer(g,k,draw){
 if(k<=.001)return
 g.save();g.globalAlpha*=min(k,1);draw();g.restore()
}
function curve(g,P,c,width=0){
 g.beginPath();g.moveTo(P[0][0],P[0][1])
 for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1])
 if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}
 else{g.closePath();g.fillStyle=c;g.fill()}
}
function line(g,a,b,c,w=1.5){curve(g,[a,b],c,w)}
function grad(g,a,b,...c){
 const l=g.createLinearGradient(a[0],a[1],b[0],b[1])
 c.forEach((col,j)=>l.addColorStop(j/(c.length-1),col))
 return l
}
const sample=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j))
function clockwork(f){
 const t=time(f),q=rig(t),move=E(464,493,f)*(1-E(611,642,f))
 if(!move)return {...q,f,t}
 const yaw=-.775-.39*E(490,510,f)-1.34*E(500,536,f)+.57*E(537,594,f)
 const el=(-.32*E(494,508,f)+.60*E(505,535,f)-.49*E(532,572,f)+.33*E(567,608,f))*move
 const tilt=.02-.205*E(480,508,f)+.41*E(505,533,f)-.32*E(532,563,f)+1.31*E(557,595,f)
 const az=mix(q.az,yaw,move),roll=mix(q.roll,tilt,move)
 const zoom=mix(q.zoom,.62+.28*S(479,503,f)+.26*S(505,530,f)+.28*S(530,556,f)+4.85*E(559,586,f),move)
 const x=277+177*S(478,502,f)+207*S(498,529,f)+139*S(530,554,f)
 const y=441+49*S(480,500,f)-83*S(500,528,f)+43*S(528,554,f)
 const aim=mix(q.aim,498,move)
 const focal=mix(5920,2310-370*S(498,551,f)+2300*E(554,604,f),move)
 const cx=mix(q.cx,x,move),cy=mix(q.cy,y,move)
 const {p:base}=set(null,{az,el,roll,cx,cy,focal,d:focal/zoom,at:[0,0,aim]})
 if(f<=570)return {...q,f,t,p:base,az,roll,zoom,cx,cy,aim}
 // Track the fixed receiver as the lens follows a shrinking interval.
 // Leave the camera on the same side of the pane through the orbit handoff.
 const lock=E(570,588,f)*(1-E(624,638,f))
 const mag=(originalGap/gapAt(f))**(.56*(1-E(628,642,f)))
 const [tx,ty]=base(0,0,receiver),follow=1-gapAt(f)/originalGap
 const dx=lock*(763-36*follow-tx),dy=lock*(353-41*follow-ty)
 const p=(x,y,z)=>{
    const [a,b,k,d]=base(x*mag,y*mag,receiver+(z-receiver)*mag)
    return [a+dx,b+dy,k,d]
 }
 return {...q,f,t,p,az,roll,zoom,cx,cy,aim}
}
function oldPoint(f,i){
 const t=time(f),v=cue([14.57,14.79,15.01][i],[16.19,16.07,16.01][i],t,.38,.48)
 const a=sin(v*PI),amp=([-196,211,0][i]+26*sin(3*PI*v+i*1.33+t*4.7))*a
 return [(.62*amp+54*a)*sin(v*PI*.93)+(i===2?rig(t).shift*(1-v):0),amp+sin(v*T)*(.5*amp+33)*a,mix(starts[i],stop,v)]
}
// All control hulls end on the incident side of z=495. An instantaneous
// change of normal velocity followed by lateral travel distinguishes
// bouncing off the face from a smooth reversal in empty space.
const shots=[
 [
  [467,...oldPoint(467,0)],
  [493,-20,-65,-1730,-56,-250,-1525,5,-234,-1098],
  [516,70,-201,-711,126,-181,-412,78,-91,-270],
  [534,19,-57,-86,-62,-8,7,-32,8,30],
  [554,-4,29,81,0,0,394,0,0,stop]
 ],[
  [467,...oldPoint(467,1)],
  [495,0,0,-970,134,190,-915,211,207,-614],
  [513,260,217,-422,37,305,-121,-33,198,86],
  [526,-46,151,195,-72,71,397,-67,55,stop],
  [529,-67,52,stop,-58,51,stop,-55,56,stop],
  [541,-9,71,252,-59,184,93,-29,156,91],
  [554,-5,121,89,-32,58,394,-12,45,stop]
 ],[
  [467,...oldPoint(467,2)],
  [483,118,0,0,274,-38,23,269,-92,65],
  [498,261,-176,118,109,-89,377,54,-62,stop],
  [501,53,-59,stop,48,-55,stop,44,-57,stop],
  [517,29,-66,249,-157,-257,74,-99,-235,53],
  [537,-22,-208,24,140,-115,-102,80,-108,-49],
  [554,21,-102,9,33,-62,398,12,-45,stop]
 ]
]
function ray(f,i){
 if(f<=467)return oldPoint(f,i)
 if(f>=554){
   const s=1-E(558,582,f),u=max(0,f-557)
   const rebound=39*sin(PI*clamp(u/18))*exp(-u*.082)
   const k=[0,-1,1][i]
   return [k*s*(12+19*sin(u*.2)),-k*s*(45+21*sin(.22*u)),receiver-gapAt(f)-rebound*(1+k*.21)]
 }
 const seq=shots[i],j=seq.findIndex(n=>n[0]>=f),a=seq[j-1],b=seq[j]
 const u=(f-a[0])/(b[0]-a[0]),v=1-u
 return [0,1,2].map(i=>v**3*a[a.length-3+i]+3*u*v*v*b[1+i]+3*u*u*v*b[4+i]+u**3*b[7+i])
}
const hits=[[498,2],[526,1],[554,0]]
function heat(f,at){
 return S(at-3,at,f)*(1-S(at+2,at+13,f))
}
function outline(g,P){
 g.beginPath()
 for(const [x,y] of P)g.lineTo(x,y)
 g.closePath();g.clip()
}
function pulse(g,q,frame,id){
 const {f,p}=q,dt=f-frame
 if(dt<0||dt>54)return
 const [u,v]=ray(frame,id),at=(x,y)=>p(u+x,v+y,zIn)
 const power=id===0?1.32:1
 const sig=at(0,0),burst=heat(f,frame)
 glow(g,sig[0],sig[1],191*sig[2]*power,'#FF6547',.49*burst)
 for(let j=0;j<3;j++){
    const k=clamp((dt-j*3.7)/37)
    if(k<=0||k>=1)continue
    const r=power*(12+392*(1-(1-k)**2))
    const ring=(R)=>sample(102,a=>at(R*cos(T*a),R*sin(T*a)))
    layer(g,1-k,()=>{
      const edge=ring(r)
      curve(g,edge,j?'#AC9FFF29':'#FFEED239',max(2,14*sig[2]*(1-k)))
      curve(g,edge,j?'#D1CBFFCC':'#FFF8E4',j?2.65:4)
      if(!j){
         curve(g,ring(r-11),'#FF925BB0',2.5)
         for(let b=0;b<3;b++){
            const a=b*T/3+f*.017
            curve(g,sample(16,s=>at((r-17)*cos(a+s*.84),(r-17)*sin(a+s*.84))),'#FFCF9F',3.7)
         }
      }
    })
 }
 // Finite rays run out along the glass, never across the aperture.
 layer(g,burst,()=>{
    for(let j=0;j<12;j++){
       const a=j*T/12+.14*id,r=power*(37+(j%3===0?214:105)*S(0,10,dt))
       const A=at(cos(a)*r*.27,sin(a)*r*.27),B=at(cos(a)*r,sin(a)*r)
       line(g,A,B,grad(g,A,B,'#FFAA7F00','#FFFBC8','#E8DEFF00'),j%3?2.3:4)
    }
 })
}
function windowPane(g,q){
 const {f}=q
 const p=(x,y,z)=>q.p(x,y,glassZ(f,z))
 const show=S(465,489,f),on=1-E(608,646,f)
 const mid=p(0,0,zIn)
 const pulseValue=hits.reduce((a,[frame])=>a+heat(f,frame),0)
 require('./glass.cjs')(g,{...q,p},on,.43+.57*show,670*cos(q.az)-64,pulseValue)
 layer(g,on,()=>{
   glow(g,mid[0],mid[1],149*mid[2],V,.22)
   for(const [frame,id] of hits)pulse(g,q,frame,id)
   for(const i of [0,1,2]){
      const [x,y,z]=ray(f,i),k=E(286,stop,z)
      if(!k)continue
      const [a,b,r]=p(x,y,zIn)
      glow(g,a,b,82*r,'#FF5B31',k*(.29-.245*S(548,567,f)))
   }
   const pressure=E(550,558,f)*(1-E(582,609,f))
   layer(g,pressure,()=>{
      for(let j=0;j<2;j++){
         const age=((f-550+14*j)%28)/28
         const r=18+137*(1-(1-age)**2)
         layer(g,.78*(1-age),()=>{
           const circle=sample(82,a=>p(r*cos(T*a),r*sin(T*a),zIn))
           curve(g,circle,'#FFD0A8',2.6)
         })
      }
   })
 })
}
function launch(g,q,i){
 const {p,f}=q
 const light=ray(f,i),head=p(...light)
 const [x,y,k]=head
 const r=mix(k*21+(i===2?5.7*(1-q.edge):0),min(29+9*S(526,550,f),k*37+6),S(469,493,f))*(1-S(547,570,f))+21*k*S(547,570,f)
 const squeeze=heat(f,hits[2-i][0])+.78*heat(f,554)*(i?1:0)
 const cut=i===2?501:i===1?529:554
 const kick=max(0,f-cut),old=f<=cut
 const span=old?13:min(13,kick)
 const wake=sample(48,a=>p(...ray(f-span*a,i)))
 const length=hypot(x-wake[48][0],y-wake[48][1])
 const gain=S(465+4*i,487+4*i,f)*(1-S(554,569,f))*S(8,113,length)
 layer(g,gain,()=>{
   for(let j=18;j>=0;j--){
      const [a,b,z]=wake[Math.floor(48*j/18)]
      glow(g,a,b,39*z+18,'#FF5835',.19*(1-j/18))
   }
   const tip=wake[wake.length-1]
   curve(g,wake,grad(g,head,tip,'#FF6D2A','#FA482F00'),8)
   curve(g,wake,grad(g,head,tip,'#FFF4D8','#FFB17800'),3.1)
 })
 // Residual wake at the old contact stays attached to the wall on rebound.
 if(!old&&kick<12){
   const residual=sample(42,a=>p(...ray(cut-12*a,i)))
   layer(g,1-S(0,12,kick),()=>curve(g,residual,grad(g,residual[0],residual[42],'#FFB56E','#F7493D00'),4))
 }
 return ()=>layer(g,i===0?1:1-E(568,581,f),()=>{
   g.translate(x,y);g.rotate(q.roll)
   glow(g,0,0,r*3.2,'#FF582C',.28*S(467,489,f)*(1-S(556,581,f)))
   ball(g,0,0,r*coreScale(f),squeeze)
 })
}
function track(g,q){
 const {p,f}=q
 // The trailing end is sampled from the same position history as the
 // luminous core. Long-exposure fibres remain at the collision sites.
 for(let i=0;i<3;i++){
   const end=f>554?min(556,f):f
   const len=max(0,min(end-456,32+4*i))
   const flight=u=>ray(end-u*len,i)
   const v=S(463,483,f)*(1-S(560,574,f))
   const points=sample(80,u=>p(...flight(u)))
   for(const s of [-1,1]){
     const path=sample(80,(u,j)=>{
       const [x,y,z]=flight(u)
       const d=sin(u*PI)*s*(12+7*i)
       return p(x+cos(9*u-f*.05+i)*d,y+sin(9*u-f*.05+i)*d,z)
     })
     layer(g,.78*v,()=>curve(g,path,grad(g,points[0],points[80],'#FFD5BE','#DFCBFFB5','#AB8CFF00'),1.85))
   }
 }
}
function afterstrand(q,i,s,v){
 const a=PI*v,wave=sin(a)
 const z=mix(starts[i],stop,v)
 const amp=([-196,211,0][i]+26*sin(3*a+i*1.33+q.t*4.7)*s)*wave
 const x=(.62*amp+54*wave*s)*sin(a*.93)
 const y=amp+sin(2*a)*(.5*amp+33*s)*wave
 const current=ray(q.f,i)
 return q.p(x+current[0]*v,y+current[1]*v,z+(current[2]-stop)*v)
}
const coreScale=f=>1-.58*(1-Math.sqrt(gapAt(f)/originalGap))*(1-E(631,645,f))
function measure(g,q){
 const {p,f}=q,[x,y]=p(0,0,receiver),[a,b]=p(...ray(f,0))
 layer(g,S(575,581,f)*(1-S(623,628,f)),()=>{
    const len=hypot(x-a,y-b),h=(b-y)/len,k=(x-a)/len,d=164
    const top=[x+h*d,y+k*d],bot=[a+h*d,b+k*d]
    line(g,top,bot,'#E6D6FF',2.65)
    for(const [u,v] of [top,bot]){
      line(g,[u-h*68,v-k*68],[u,v],'#EDE2FFAD',1.4)
      line(g,[u-h*11,v-k*11],[u+h*11,v+k*11],W,2.8)
    }
    // Round the measured difference only once so the two decimal labels
    // resolve to exactly the same receiver coordinate on every frame.
    const gap=Math.round((receiver-ray(f,0)[2])*10)
    D.code(g,'gap = '+(gap/10).toFixed(1),max(top[0],bot[0])+28,bot[1]+14,{size:45,shadow:false})
    D.code(g,'you.z = '+receiver,x-62,y-77,{size:36,align:'right',shadow:false})
    D.code(g,'me.z = '+((receiver*10-gap)/10).toFixed(1),a-56,b+99,{size:36,align:'right',shadow:false})
 })
}
module.exports=function wall(g,f){
 if(f<=465){require('./chorus.cjs')(g,f);require('./c.cjs')(g,f,D);return}
 if(f>=655){
   gallery(g,f);caption(g,f,D);return
 }
 clock(1772+f)
 const q=clockwork(f),{t,p,turn,macro}=q
 g.lineJoin='round';g.lineCap='round'
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 layer(g,1-S(470,510,f),()=>{
    glow(g,1260,640,860,'#5940C2',.48)
    glow(g,496,342,720,'#6552CD',.29)
 })
 layer(g,(1-S(14.7,15.78,t))*(1-E(473,494,f)),()=>plates(g,t,q))
 layer(g,1-E(18.2,20.31,t),()=>glow(g,870,451,870,V,.27))
 layer(g,1-S(472,496,f),()=>rail(g,t,q))
 const target=p(0,0,receiver),left=E(18.20,20.02,t)*E(630,642,f)
 const px=mix(target[0],253,left),py=mix(target[1],424,left)
 const boost=S(468,497,f)*(1-S(538,553,f))
 const pr=mix(22*target[2]+9*turn*(1-q.edge)+boost*15,21,left)*coreScale(f)
 const ang=.005+macro*.334*(1-left)
 const wire=()=>line(g,[px-1500*cos(ang),py+1500*sin(ang)],[px,py],W,4+macro*(1-left)*6)
 const red=()=>{
    if(f<628){
       if(f<574)track(g,q)
       layer(g,.44*S(556,578,f),()=>{
          for(let j=0;j<6;j++){
            const i=j%3,s=j<3?1:-1
            ribbon(g,u=>afterstrand(q,i,s,1-u),(2.1+q.macro*2.88)*(1+.18*i),1,(t-18.1-.19*i)*.37,0,t*1.2+j)
          }
       })
       return [2,1,0].map(i=>launch(g,q,i))
    }else{
       orbit(g,q,t,{knot,ribbon,ball,signal:()=>1,journey:(_,__,i,s,v)=>{
          const [x,y,k]=afterstrand(q,i,s,v)
          return [x,y,k*coreScale(f)]
       },hit:0})
    }
 }
 // A single depth-order swap occurs at the grazing angle. The material
 // extends between the two centres on both sides of this transition.
 if(cos(q.az)>.00001){
    const cores=red();windowPane(g,q);wire();cores.forEach(draw=>draw())
 }else{
    wire();windowPane(g,q);red()?.forEach(draw=>draw())
 }
 // Resolve the two emissive centres through the translucent material.
 // Keep the blue spill narrow at contact so the measured gap remains dark.
 layer(g,S(477,506,f)*(1-E(621,640,f)),()=>{
    glow(g,px,py,pr*1.54,'#5021FB',.68)
    glow(g,px,py,pr*.85,'#568EFF',.83)
 })
 nova(g,px,py,pr,false)
 layer(g,1-E(466,485,f),()=>caption(g,f,D))
 layer(g,E(478,492,f)*(1-E(540,554,f)),()=>{
   D.code(g,'me.z += dz;',max(103,q.cx-414),111,{size:38,line:24,reveal:S(479,496,f),shadow:false})
 })
 measure(g,q)
}


