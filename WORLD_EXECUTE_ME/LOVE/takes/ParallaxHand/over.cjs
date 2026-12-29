'use strict'
// Shoulder view. Frame indices are local to the refusal reel.
// Two original cels meet behind a passing lock. Both use the earring's
// pivot and the same outgoing ray. No face or hand is warped between views.
const {createCanvas}=require('@napi-rs/canvas')
const {PNG}=require('pngjs')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {PI,T,clamp,mix,S,E,gate,seq,fade,grad,line,dot,path,glow,text,star,W}=require('../Refract/paint.cjs')
const {sin,cos,abs,exp,max,min,floor,hypot,sqrt,atan2}=Math
const {lens,paper,crown,initial,leak,orbit,hot}=require('./base.cjs')
const D=require('../Runtime/type.cjs')
const hand=require('./cels.cjs'),{erase}=require('./redact.cjs')
const profile=require('../Counterpoint/ref-crown.cjs')
const img=PNG.sync.read(readFileSync(join(__dirname,'nape.png')))
const cel=createCanvas(img.width,img.height)
{
 const g=cel.getContext('2d'),d=g.createImageData(img.width,img.height)
 d.data.set(img.data);g.putImageData(d,0,0)
}
const plate=createCanvas(1920,1080), layer=plate.getContext('2d')
function start(){
 layer.resetTransform();layer.clearRect(0,0,1920,1080)
 layer.setTransform(1.2,0,0,1.2,0,0)
 layer.lineJoin='round';layer.lineCap='round'
 return layer
}
const xy=(a,b,z,r,x,y)=>[a+z*(x*cos(r)-y*sin(r)),b+z*(x*sin(r)+y*cos(r))]
const view=(P,x,y)=>xy(P.a,P.b,P.scale,P.roll,x-616,y-337)
function camera(f,old){
 const settle=E(475,579,f), drift=E(525,663,f),lean=E(603,719,f),back=E(692,808,f)
 const closer=E(728,845,f),out=E(750,826,f)
 const a=mix(317+331*settle-58*drift+16*lean,old.a,out)
 const b=mix(335-54*gate(478,540,542,615,f)-17*lean+9*back,old.b,out)
 const roll=mix(-.183+.232*settle-.077*drift+.103*back,old.roll,out)
 const scale=1.047+.72*(1-settle)+.148*lean+.79*closer
 const z=scale*(1.061+.046*drift)
 const arc=1-1.58*drift+.73*back
 // Slow down through the contact. The near shoulder goes a little
 // further than the arm, the engraving behind it drifts the least.
 const x=1072+194*settle-114*drift+145*lean+798*closer
 const y=473+74*settle-40*drift-31*lean+75*closer
 const size=.884+1.67*(1-settle)+.135*drift+.151*lean+.62*closer
 const nod=-.073+.145*settle-.196*lean+.12*back
 return {x,y,z,roll,a,b,scale,arc,size,nod,settle,lean,closer}
}
function shoulder(g,f,P){
 const {x,y,size,nod}=P
 const h=start()
 const pos=([u,v])=>xy(x,y,size,nod,u-462,v-668)
 orbit(h,x,y,size,nod,()=>{
    h.imageSmoothingQuality='high'
    h.drawImage(cel,-462,-668)
    // Narrow moving reflection cast by the brass wire.
    const u=gate(588,645,694,741,f)
    h.save();h.globalCompositeOperation='source-atop'
    glow(h,-153,84,198,201,'#e15a29',.12+.17*u)
    h.restore()
 })
 const edge=[[407,253],[357,334],[321,433],[334,533],[387,621],[386,708],[321,817],[270,914],[240,987]]
 erase(h,f,'hair',{edge:edge.map(pos),jewel:[x,y],logo:pos([430,438])})
 // The read-only address still lights the same pendant.
 const blink=hot(f,522,17)+.86*hot(f,670,15)+hot(f,720,12)
 glow(h,x,y,121*size,104*size,'#ff451b',.28+.36*blink)
 glow(h,x,y-6*size,103*size,3.6*size,'#ffb970',.86*blink)
 g.drawImage(plate,0,0,1600,900)
}
function reach(g,f,P){
 const h=start(),p=hand.pose(f)
 hand.draw(h,f)
 h.save();h.globalCompositeOperation='source-atop'
 const pulse=gate(579,658,692,726,f)
 glow(h,...p.tip,170,112,'#ff682e',.26+.40*pulse)
 glow(h,p.palm[0]-10,p.palm[1]-119,271,131,'#f67d41',.17+.157*pulse)
 h.restore()
 erase(h,f,'hand',p)
 const release=E(715,804,f)
 orbit(g,P.a+82*release,P.b+370*release,P.scale,P.roll,()=>{
   g.imageSmoothingQuality='high'
   g.drawImage(plate,-616,-337,1600,900)
 })
}
function atlas(g,f,P){
 paper(g,f,P)
 const turn=E(497,598,f),turn2=E(566,710,f)
 const x=1062-298*turn-122*turn2+112*P.closer,y=346+34*turn+31*turn2
 const roll=-.22+.1*turn+.26*turn2
 // The old crown is left behind as the camera crosses the shoulder.
 fade(g,1-S(518,587,f),()=>{
   orbit(g,1037+485*turn,460-78*turn,1+.36*turn,-.15,()=>crown(g,f))
 })
 const s=1.25-.26*turn+.28*turn2+.91*P.closer
 glow(g,x,y,685,473,'#fffbeb',.83)
 orbit(g,x,y,s,roll,()=>{
   fade(g,.45,()=>{
    for(let i=0;i<4;i++){
      const r=[429,449,558,566][i]
      dot(g,0,0,r,r*.67,'#965c86a3',i===0?2:1)
    }
    for(let j=0;j<132;j++){
       const t=T*j/132+.13*turn-.66*turn2
       const p=d=>[d*cos(t),.67*d*sin(t)]
       const end=j%11===0?531:j%3===0?483:459
       line(g,p(447),p(end),'#874364aa',j%11?1:2.2)
       if(j%11===0){
         line(g,p(429),p(1600),'#8c567b44',1)
         dot(g,...p(532),5,4,'#ae653ad4',1.4)
         const q=p(490)
         orbit(g,q[0],q[1],1,atan2(.67*cos(t),-sin(t)),()=>text(g,'0x'+(j/11).toString(16).padStart(2,'0'),0,15,16,'#925475'))
       }
    }
   })
 })
}
// The contact pin on the rim is defined in the same coordinates as the
// distal pad. Let the nearest point drift a little under the finger.
function ring(f,p){
 const hit=gate(617,661,707,742,f)
 const r=260,base=-.04
 const dx=-236,dy=56
 const contact=Math.acos((dx*cos(base)+dy*sin(base))/r)
 const h=(-dx*sin(base)+dy*cos(base))/sin(contact)
 const pitch=mix(100+32*sin((f-485)*.018),h,hit)
 const turn=mix(.024+.26*sin((f-522)*.017),base,hit)
 const rad=gate(479,542,764,819,f)
 const point=(t,d=0)=>{
    const X=(r+d)*cos(t),Y=(pitch+d*.48)*sin(t)
    const deflect=hot(t,contact,.49)*gate(640,658,707,719,f)
    const x=X*cos(turn)-Y*sin(turn)+(p.tip[0]-380)*deflect
    const y=Y*cos(turn)+X*sin(turn)+(p.tip[1]-393)*deflect
    return [x,y]
 }
 const angle=mix(2.18,contact+T,S(515,660,f))
 return {point,contact,angle,rad}
}
function hoop(g,f,o,front){
 const {point,rad}=o
 const begin=front?0:PI,end=begin+PI
 const stroke=grad(g,-250,86,259,-46,'#3b216e','#9b4053','#ef743e')
 const base=seq(99,j=>point(mix(begin,end,j/98),-4))
 path(g,base.concat(seq(99,j=>point(mix(end,begin,j/98),4))),grad(g,-244,67,234,8,'#3723638a','#cd49528a','#ffa740a1'))
 for(const d of [-5,-1,6])path(g,seq(93,i=>point(mix(begin,end,i/92),d)),d===-1?'#ffffdf':stroke,d===-5?2.1:1.53)
 for(let j=0;j<48;j++){
    const a=begin+PI*(j+.4)/48
    line(g,point(a,6),point(a,j%4===0?18:10),stroke,j%4===0?1.5:1)
    if(j%6===0)text(g,j===42&&front?'1':'0',...point(a,29),15,'#6a3c63')
 }
}
function meridians(g,f,front){
 for(let i=0;i<2;i++){
   const begin=front?0:PI
   const slope=(i?1:-1)*(1.11-.35*sin(.016*(f-492)+i)+.62*E(652,741,f))
   const yaw=.19+.066*sin(f*.024+2.33*i)
   const p=(u,d=0)=>{
      const t=begin+PI*u
      const k=1120/(1120-sin(t)*148)
      const x=cos(t)*(152+d),y=sin(t)*(152+d)*yaw
      return [k*(x*cos(slope)-y*sin(slope)),k*(x*sin(slope)+y*cos(slope))]
   }
   for(const d of [0,4])path(g,seq(71,j=>p(j/70,d)),d?'#763c604f':'#8e536ca4',1.23)
   for(const u of [.21,.67])dot(g,...p(u),3.1,3.1,'#9c456a')
 }
}

// A single precessing ember leaves the pendant and becomes the
// contact point. Its halo is reflected on the pad, even after impact.
function type(g,f,P){
 const {a,b,z,scale,roll}=P
 const p=hand.pose(f),o=ring(f,p)
 // Continue the very same stroke under the cut, then bring the point
 // down on the wire tangentially. Sampling the past draws a real trail.
 const point=t=>{
   const at=lens(t,...require('../Counterpoint/refusal.cjs').view(t)(1304,0))
   const c=t===f?P:camera(t,at), loop=t===f?o:ring(t,hand.pose(t))
   const start=E(460,541,t)
   const from=xy(at.x,at.y,at.z,at.roll,at.u*start*start*(3-2*start),at.v*start*start+167*sin(PI*start)*(1-.72*start))
   const to=xy(c.a,c.b,c.scale,c.roll,...loop.point(loop.angle))
   return from.map((v,i)=>mix(v,to[i],S(497,520,t)))
 }
 const touch=hot(f,665,10)+hot(f,709,7)
 glow(g,a,b,293*scale,294*scale,'#ffffe3',.49)
 orbit(g,a,b,scale,roll,()=>{
   fade(g,o.rad,()=>{
      meridians(g,f,false)
      hoop(g,f,o,false)
   })
   if(f<710)orbit(g,0,0,z/scale,0,()=>initial(g,f,false))
   fade(g,o.rad,()=>{
     meridians(g,f,true)
     hoop(g,f,o,true)
   })
   // The contact discharges along the two sides of the ring.
   const q=gate(649,663,700,733,f)
   if(q){
     for(const d of [-1,1]){
       const c=E(655,717,f)
       fade(g,q,()=>{
         const stripe=seq(41,j=>o.point(o.contact+d*c*j/40*PI))
         path(g,stripe,'#f0742846',16)
         path(g,stripe,'#ee5829',3.4)
         path(g,stripe,'#fff8ca',1.5)
         glow(g,...stripe.at(-1),50,57,'#fa4328',.8)
       })
     }
   }
 })
 fade(g,gate(488,509,682,709,f),()=>{
    const [x,y]=point(f)
    if(f<650){
      const tail=seq(14,j=>point(f-13+j))
      path(g,tail,grad(g,...tail[0],x,y,'#fd711000','#ff7f42','#f66034'),3.4)
    }
    glow(g,x,y,95,65,'#ff5628',.48+.27*touch)
    star(g,x,y,17+10*touch,true)
    const press=S(657,687,f)
    fade(g,gate(657,666,683,699,f),()=>{
       dot(g,x,y,72*press,72*press,'#cb4628',1.7)
       glow(g,x,y,218,5,'#ffb04b',.85)
    })
 })
 const declare=f<641
 const vis=declare?gate(523,555,620,639,f):gate(640,655,701,717,f)
 fade(g,vis,()=>{
   const px=a+22-88*E(631,675,f)
   const py=max(64,b-206*scale)
   glow(g,px,py-16,245,63,'#fff6db',.98)
   glow(g,px,py-12,189,42,'#fffefe',.85)
   D.code(g,declare?'const I = 1;':'I = 0;',px,py,{align:'center',light:true,size:declare?42:51,reveal:declare?E(524,556,f):E(639,660,f),cursor:!declare})
 })
}
// A wind-blown foreground lock conceals the change between the two
// drawn poses. Its rim goes slightly ahead of the rest of the silhouette.
function veil(g,f,render){
 if(f>=533){render();return}
 const t=S(475,533,f)
 const c=-972+3510*t
 const point=(y,offset)=>[c+(y-400)*.72+197*sin(y*.0032+.77*t)+offset,y]
 const stroke=offset=>seq(49,i=>point(-70+i*22,offset))
 g.save()
 g.beginPath()
 g.moveTo(-200,-70)
 for(const p of stroke(0))g.lineTo(...p)
 g.lineTo(-200,1000);g.closePath();g.clip()
 render()
 g.restore()
 const fillet=(offset,width,color)=>{
   const curve=stroke(offset)
   const rev=curve.map(([x,y],k)=>[x+width*(.57+.43*sin(PI*k/48+.08*(f-478))),y])
   path(g,[...curve,...rev.reverse()],color)
 }
 fillet(-60,349,'#1f1233')
 fillet(3,186,'#331b48')
 fillet(18,35,'#4f2c69')
 fillet(-82,14,'#452659')
 fillet(-27,31,'#3f235b')
 fillet(220,4,'#5c3c78')
 fillet(67,6,'#865078')
 path(g,stroke(-60),'#c49478',2.1)
}
module.exports=function(g,f,hx,hy,k){
 if(f<533)profile(g,f,hx,hy,k)
 const original=lens(f,hx,hy,k),p=camera(f,original)
 veil(g,f,()=>{
    atlas(g,f,p)
    // As soon as the contact breaks, the cut recedes behind the
    // hand. Her open palm drifts down in front of the distant stroke.
    if(f<719)reach(g,f,p)
    type(g,f,p)
    if(f>=719){
      leak(g,f,p)
      reach(g,f,p)
    }
    shoulder(g,f,p)
 })
 if(f<719)leak(g,f,p)
}
module.exports.camera=camera
module.exports.ring=ring
