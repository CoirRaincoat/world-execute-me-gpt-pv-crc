'use strict'
// Shoulder view. Frame indices are local to the refusal reel.
// Two original cels meet behind a passing lock. Both use the earring's
// pivot and the same outgoing ray. No face or hand is warped between views.
const {createCanvas}=require('@napi-rs/canvas')
const {dust}=require('../ResonanceHand/dissolve.cjs')
const {PI,T,clamp,mix,S,E,gate,seq,fade,grad,line,dot,path,glow,text,star,W}=require('../Refract/paint.cjs')
const {sin,cos,abs,exp,max,min,floor,hypot,sqrt,atan2}=Math
const {lens,paper,crown,initial,leak,orbit,hot}=require('../ParallaxHand/base.cjs')
const D=require('../Runtime/type.cjs')
const body=require('./whole.cjs')
const profile=require('../Counterpoint/ref-crown.cjs')
const plate=createCanvas(1920,1080), layer=plate.getContext('2d')
function start(){
 layer.resetTransform();layer.clearRect(0,0,1920,1080)
 layer.setTransform(1.2,0,0,1.2,0,0)
 layer.lineJoin='round';layer.lineCap='round'
 return layer
}
const xy=(a,b,z,r,x,y)=>[a+z*(x*cos(r)-y*sin(r)),b+z*(x*sin(r)+y*cos(r))]
function camera(f,old){
 const settle=E(469,575,f), drift=E(528,672,f),lean=E(594,688,f),back=E(684,796,f)
 const closer=E(735,852,f),out=E(749,841,f)
 // Move with the heart, drift left at a different depth to the armillary,
 // then follow the vertical slit back to the camera from the original cut.
 const roll=mix(-.192+.245*settle-.123*drift+.145*back,old.roll,out)
 const scale=1.03+.56*(1-settle)+.093*lean+.91*closer
 const z=scale*(1.061+.046*drift)
 const arc=1-1.58*drift+.73*back
 const figure=body.pose(f)
 const {jewel:[x,y]}=figure
 // Move the orbit itself into the waiting finger. Use the same projected
 // point for both the emitter and the ellipse, even during the slow drift.
 const [dx,dy]=xy(0,0,scale,roll,260*Math.SQRT1_2,86)
 const [tx,ty]=figure.tip
 const dock=E(579,655,f),recede=E(714,773,f)
 const fly=E(500,564,f)
 const a=mix(mix(206+153*fly,tx-dx,dock)-125*recede,old.a,out)
 const b=mix(mix(302-43*fly,ty-dy,dock)-54*recede,old.b,out)
 return {x,y,z,roll,a,b,scale,arc,settle,lean,closer,figure}
}
function character(g,f,P){
 if(f>=841)return
 const p=P.figure,h=start()
 body.draw(h,p,f)
 // The same warm light catches her fingertips, sleeve and ear.
 const pulse=gate(631,663,700,728,f)
 h.save();h.globalCompositeOperation='source-atop'
 glow(h,...p.tip,146,132,'#ff5821',.12+.49*pulse)
 glow(h,p.wrist[0]-15,p.wrist[1]-62,230,131,'#ed822f',.09+.17*pulse)
 glow(h,p.jewel[0]-73,p.jewel[1]+60,202,145,'#ff6933',.07+.15*pulse)
 h.restore()
 dust(h,f,p)
 const flash=hot(f,522,17)+.86*hot(f,670,15)+hot(f,720,12)
 const [x,y]=p.jewel
 glow(h,x,y,114,87,'#ff3d19',.3+.48*flash)
 glow(h,x,y-3,95,3.6,'#ffbd78',.92*flash)
 g.drawImage(plate,0,0,1600,900)
 if(f>650&&f<721)fade(g,gate(650,661,704,721,f),()=>{
    const [a,b]=p.tip
    glow(g,a,b,66,35,'#ff5d16',.45)
    glow(g,a,b,69,2.7,'#ffecbc',.95)
    star(g,a,b,8+5*hot(f,657,10),true)
    dot(g,a,b,2.6+2.6*hot(f,662,8),2.6+2.6*hot(f,662,8),'#fffbd2')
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
// The wire rotates as a single ellipse. No deformation at contact.
function ring(f,P){
 const hit=E(581,653,f)*(1-E(714,775,f)),r=260
 const contact=PI/4
 const pitch=mix(110+39*sin((f-485)*.018),86*Math.SQRT2,hit)
 const turn=mix(.056+.33*sin((f-523)*.017),0,hit)
 const rad=gate(495,539,764,819,f)
 const point=(t,d=0)=>{
    const X=(r+d)*cos(t),Y=(pitch+d*.48)*sin(t)
    return [X*cos(turn)-Y*sin(turn),Y*cos(turn)+X*sin(turn)]
 }
 const angle=mix(1.99,contact+T,S(513,658,f))
 return {point,contact,angle,rad}
}
function hoop(g,f,o,front){
 const {point,rad}=o
 // Only the arc laid down behind the lamp is visible at the reveal.
 // Let the front curl out from the left and complete the rim after the pull-out.
 const begin=front?1.99*(1-E(537,603,f)):PI
 const end=min(o.angle,front?PI:T)
 if(end-begin<.002)return
 const stroke=grad(g,-250,86,259,-46,'#3b216e','#9b4053','#ef743e')
 const base=seq(99,j=>point(mix(begin,end,j/98),-4))
 path(g,base.concat(seq(99,j=>point(mix(end,begin,j/98),4))),grad(g,-244,67,234,8,'#3723638a','#cd49528a','#ffa740a1'))
 for(const d of [-5,-1,6])path(g,seq(93,i=>point(mix(begin,end,i/92),d)),d===-1?'#ffffdf':stroke,d===-5?2.1:1.53)
 for(let j=0;j<48;j++){
    const a=(front?0:PI)+PI*(j+.4)/48
    if(a<begin||a>end)continue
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
 const o=ring(f,P)
 // Continue the very same stroke under the cut, then bring the point
 // down on the wire tangentially. Sampling the past draws a real trail.
 const point=t=>{
   const at=lens(t,...require('../Counterpoint/refusal.cjs').view(t)(1304,0))
   const c=t===f?P:camera(t,at), loop=t===f?o:ring(t,c)
   const start=E(460,541,t)
   const from=xy(at.x,at.y,at.z,at.roll,at.u*start*start*(3-2*start),at.v*start*start+167*sin(PI*start)*(1-.72*start))
   const to=xy(c.a,c.b,c.scale,c.roll,...loop.point(loop.angle))
   // Clear the near thumb while the over-shoulder view enters.
   // Rejoin the original orbit before its first engraved segment.
   const under=E(491,504,t)*(1-E(505,527,t))
   return from.map((v,i)=>mix(v,to[i],S(497,520,t))+(i===1?102:-20)*under)
 }
 const touch=hot(f,665,10)+hot(f,709,7)
 glow(g,a,b,293*scale,294*scale,'#ffffe3',.49)
 orbit(g,a,b,scale,roll,()=>{
   fade(g,o.rad,()=>{
      fade(g,S(539,569,f),()=>meridians(g,f,false))
      hoop(g,f,o,false)
   })
   if(f<710)orbit(g,0,0,z/scale,0,()=>initial(g,f,false))
   fade(g,o.rad,()=>{
     fade(g,S(539,569,f),()=>meridians(g,f,true))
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
      const tail=seq(14,j=>point(f-(13-j)*mix(.3,1,S(513,557,f))))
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
 const vis=declare?gate(523,555,620,639,f):gate(640,655,747,766,f)
 fade(g,vis,()=>{
   const px=a+22-51*E(631,675,f)-9*S(698,728,f)
   const py=max(69,b-201*scale)
   glow(g,px,py-16,245,63,'#fff6db',.98)
   glow(g,px,py-12,189,42,'#fffefe',.85)
   if(declare) D.code(g,'const I = 1;',px,py,{align:'center',light:true,size:42,reveal:E(524,556,f)})
   else if(f<702) D.code(g,'I = 0;',px,py,{align:'center',light:true,size:51,reveal:E(639,660,f),cursor:true})
   else {
     // Roll *only* the value back to the immutable bit as the orbit comes loose.
     const w=D.width('1',51), bit=px+w
     const u=E(703,714,f),spring=hot(f,715,5)
     D.code(g,'I =  ;',px,py,{align:'center',light:true,size:51,cursor:f<718})
     glow(g,bit+w*.5,py-17,69,48,'#ffb34b',.70*spring)
     g.save();g.beginPath();g.rect(bit-2,py-43,w+4,50);g.clip()
     D.code(g,'0',bit,py+50*u,{light:true,size:51})
     D.code(g,'1',bit,py-50*(1-u)+4*spring,{light:true,size:51})
     g.restore()
   }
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
    type(g,f,p)
    // The refusal stroke is behind the uninterrupted, waist-up drawing.
    leak(g,f,p)
    character(g,f,p)
 })
}
module.exports.camera=camera
module.exports.ring=ring
